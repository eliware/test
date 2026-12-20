import { randomUUID } from "node:crypto";
import { readFile, unlink, writeFile } from "node:fs/promises";
import { hostname } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import withGuard from "./validation-lock/guard.mjs";
import acquireLockFile from "./validation-lock/acquire.mjs";
import createLockReleaser from "./validation-lock/release.mjs";
import identifyLockHost from "./validation-lock/identify-host.mjs";
import isOwnerTerminated from "./validation-lock/is-owner-terminated.mjs";

const heartbeatMs = 15000;
const staleMs = 45000;

export default async function acquireSharedValidationLock(directory, options = {}) {
  const path = join(directory, "eliware-test.lock");
  const hostIdentity = await identifyLockHost();
  const now = new Date().toISOString();
  const owner = {
    lockId: randomUUID(),
    host: hostname(),
    hostIdentity,
    pid: process.pid,
    run:
      [process.env.GITHUB_RUN_ID, process.env.GITHUB_RUN_ATTEMPT, process.env.GITHUB_JOB]
        .filter(Boolean)
        .join("/") || null,
    startedAt: now,
    heartbeatAt: now,
  };
  const deadline =
    Date.now() + (options.waitMs ?? (process.env.GITHUB_ACTIONS === "true" ? 120000 : 0));
  let acquired = false;
  let identity;
  do {
    acquired = await withGuard(directory, async () => {
      let existing;
      try {
        existing = JSON.parse(await readFile(path, "utf8"));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
      if (existing) {
        const age = Date.now() - Date.parse(existing.heartbeatAt);
        if (
          existing.recoveryRequired ||
          !(age >= staleMs && isOwnerTerminated(existing, hostIdentity))
        )
          return false;
        await unlink(path);
      }
      identity = await acquireLockFile(path, owner);
      return Boolean(identity);
    });
    if (acquired || Date.now() >= deadline || options.signal?.aborted) break;
    await delay(Math.min(250, Math.max(1, deadline - Date.now())));
  } while (Date.now() < deadline);
  if (!acquired) return null;
  let pending = Promise.resolve();
  const update = () => {
    pending = pending
      .then(() =>
        withGuard(directory, async () => {
          const current = JSON.parse(await readFile(path, "utf8"));
          if (current.lockId !== owner.lockId)
            throw new Error("Validation lock ownership changed.");
          owner.heartbeatAt = new Date().toISOString();
          await writeFile(path, JSON.stringify(owner));
        }),
      )
      .catch((error) => options.onFailure?.(error));
  };
  const timer = setInterval(update, heartbeatMs);
  timer.unref();
  const release = async () => {
    clearInterval(timer);
    await pending;
    await withGuard(directory, async () => {
      let current;
      try {
        current = JSON.parse(await readFile(path, "utf8"));
      } catch (error) {
        if (error.code === "ENOENT") return;
        throw error;
      }
      if (current.lockId === owner.lockId) await createLockReleaser(path, owner.lockId, identity)();
    });
  };
  release.retain = async () => {
    clearInterval(timer);
    await pending;
    await withGuard(directory, async () => {
      const current = JSON.parse(await readFile(path, "utf8"));
      if (current.lockId === owner.lockId) {
        owner.recoveryRequired = true;
        await writeFile(path, JSON.stringify(owner));
      }
    });
  };
  return release;
}
