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

const heartbeatMs = 5000;
const staleMs = heartbeatMs * 3;
const waitMs = 180000;

export default async function acquireSharedValidationLock(directory, options = {}) {
  const path = join(directory, "eliware-test.lock");
  const hostIdentity = await identifyLockHost();
  const now = new Date().toISOString();
  const owner = {
    lockId: randomUUID(),
    host: hostname(),
    hostIdentity,
    pid: process.pid,
    startedAt: now,
    heartbeatAt: now,
  };
  const deadline = Date.now() + (options.waitMs ?? waitMs);
  let acquired = false;
  let identity;
  let observation;
  let unchangedChecks = 0;
  do {
    acquired = await withGuard(directory, async () => {
      let existing;
      try {
        existing = JSON.parse(await readFile(path, "utf8"));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
      if (existing) {
        const snapshot = JSON.stringify([existing.lockId, existing.heartbeatAt]);
        unchangedChecks = observation === snapshot ? unchangedChecks + 1 : 0;
        observation = snapshot;
        const age = Date.now() - Date.parse(existing.heartbeatAt);
        if (
          existing.recoveryRequired ||
          unchangedChecks < 3 ||
          !(age >= staleMs && isOwnerTerminated(existing, hostIdentity))
        )
          return false;
        await unlink(path);
      }
      observation = undefined;
      unchangedChecks = 0;
      owner.startedAt = owner.heartbeatAt = new Date().toISOString();
      identity = await acquireLockFile(path, owner);
      return Boolean(identity);
    });
    if (acquired || Date.now() >= deadline || options.signal?.aborted) break;
    try {
      await waitForRetry(Math.min(heartbeatMs, Math.max(1, deadline - Date.now())), options.signal);
    } catch (error) {
      if (options.signal?.aborted) break;
      throw error;
    }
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

function waitForRetry(ms, signal) {
  return signal ? delay(ms, undefined, { signal }) : delay(ms);
}
