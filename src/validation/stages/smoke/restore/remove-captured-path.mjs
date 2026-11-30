export default async function removeCapturedPath(path, fs) {
  let metadata;
  try {
    metadata = await fs.lstat(path);
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }
  if (metadata.isSymbolicLink()) await fs.unlink(path);
  else
    await fs.rm(path, {
      recursive: metadata.isDirectory(),
      force: true,
    });
}
