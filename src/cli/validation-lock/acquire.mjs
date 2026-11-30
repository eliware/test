import { open, unlink } from "node:fs/promises";

export default async function acquireValidationLockFile(lockPath, metadata, operations = {}) {
  const openFile = operations.open ?? open;
  const removeFile = operations.unlink ?? unlink;
  let file;
  try {
    file = await openFile(lockPath, "wx");
  } catch (error) {
    if (error.code === "EEXIST") return null;
    throw error;
  }
  let lockIdentity;
  try {
    await file.writeFile(JSON.stringify(metadata));
    lockIdentity = await file.stat();
  } catch (error) {
    const cleanupErrors = [];
    try {
      await file.close();
    } catch (cleanupError) {
      cleanupErrors.push(cleanupError);
    }
    let lockMayRemain = false;
    try {
      await removeFile(lockPath);
    } catch (cleanupError) {
      cleanupErrors.push(cleanupError);
      lockMayRemain = true;
    }
    if (cleanupErrors.length > 0) {
      const recovery = lockMayRemain
        ? ` The unfinished lock can stay at ${lockPath}. Remove it after you confirm that no validation run is active.`
        : "";
      throw new AggregateError(
        [error, ...cleanupErrors],
        `Could not write lock metadata and cleanup failed.${recovery}`,
        { cause: error },
      );
    }
    throw error;
  }
  try {
    await file.close();
  } catch (error) {
    try {
      await removeFile(lockPath);
    } catch (cleanupError) {
      throw new AggregateError(
        [error, cleanupError],
        `Could not close the validation lock. A stale lock can stay at ${lockPath}.`,
        { cause: error },
      );
    }
    throw error;
  }
  return lockIdentity;
}
