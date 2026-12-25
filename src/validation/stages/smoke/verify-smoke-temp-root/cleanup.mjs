export default async function cleanUpInvalidSmokeTempDirectory(path, error, remove) {
  try {
    await remove(path);
  } catch (cleanupError) {
    if (cleanupError.code !== "ENOENT")
      return {
        error: `Cannot verify temporary smoke directory. cleanup failed at ${path}: ${cleanupError.message}`,
      };
  }
  return {
    error: `Cannot verify temporary smoke directory. removed empty path ${path}: ${error.message}`,
  };
}
