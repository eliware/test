const maxSnapshotEntries = 100_000;
const maxSnapshotBytes = 256 * 1024 * 1024;

export default async function copySmokeDirectory(path, snapshot, fs) {
  let entryCount = 0;
  let byteCount = 0;
  await fs.cp(path, snapshot, {
    recursive: true,
    dereference: false,
    verbatimSymlinks: true,
    filter: async (source) => {
      const info = await fs.lstat(source);
      entryCount += 1;
      if (entryCount > maxSnapshotEntries)
        throw new Error(`Smoke snapshot exceeds the ${maxSnapshotEntries} entry limit: ${path}`);
      if (info.isFile()) {
        byteCount += info.size;
        if (byteCount > maxSnapshotBytes)
          throw new Error(`Smoke snapshot exceeds the ${maxSnapshotBytes} byte limit: ${path}`);
      }
      return true;
    },
  });
}
