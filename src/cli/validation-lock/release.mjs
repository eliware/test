import { lstat, readFile, unlink } from "node:fs/promises";

export default function createValidationLockReleaser(
  lockPath,
  lockId,
  lockIdentity,
  operations = {},
) {
  const readText = operations.readFile ?? readFile;
  const removeFile = operations.unlink ?? unlink;
  const readStat = operations.lstat ?? lstat;
  return async () => {
    try {
      const lock = JSON.parse(await readText(lockPath, "utf8"));
      if (lock.lockId !== lockId) return;
      const currentIdentity = await readStat(lockPath);
      if (currentIdentity.dev === lockIdentity.dev && currentIdentity.ino === lockIdentity.ino)
        await removeFile(lockPath);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  };
}
