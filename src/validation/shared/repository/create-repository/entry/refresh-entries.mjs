export default async function refreshRepositoryEntries({
  snapshot,
  readDirectoryCached,
  snapshotRevision,
  rediscover,
  markStale,
}) {
  const records = await snapshot;
  const directoriesExist = await Promise.all(
    readDirectoryCached.getTrackedDirectories().map(async (directory) => {
      try {
        await readDirectoryCached(directory, true);
        return true;
      } catch (error) {
        readDirectoryCached.forget?.(directory);
        if (error?.code === "ENOENT") return false;
        markStale();
        throw error;
      }
    }),
  ).then((results) => results.every(Boolean));
  if (directoriesExist && readDirectoryCached.getRevision() === snapshotRevision) return records;
  return rediscover();
}
