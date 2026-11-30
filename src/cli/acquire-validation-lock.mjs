import { randomUUID } from "node:crypto";
import { join } from "node:path";
import acquireValidationLockFile from "./validation-lock/acquire.mjs";
import createValidationLockReleaser from "./validation-lock/release.mjs";
export default async function acquireValidationLock(root, operations = {}) {
  const lockPath = join(root, "eliware-test.lock");
  const lockId = randomUUID();
  const lockIdentity = await acquireValidationLockFile(
    lockPath,
    {
      lockId,
      pid: process.pid,
      startedAt: new Date().toISOString(),
    },
    operations,
  );
  return lockIdentity
    ? createValidationLockReleaser(lockPath, lockId, lockIdentity, operations)
    : null;
}
