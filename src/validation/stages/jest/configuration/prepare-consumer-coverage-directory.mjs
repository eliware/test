import { lstat, mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
export default async function prepareConsumerCoverageDirectory(
  root,
  fs = {},
  directory = join(root, "coverage"),
) {
  const makeDirectory = fs.mkdir ?? mkdir;
  const inspectPath = fs.lstat ?? lstat;
  const readEntries = fs.readdir ?? readdir;
  const removePath = fs.rm ?? rm;
  const cacheDirectory = join(directory, "cache");
  try {
    const info = await inspectPath(directory);
    if (info.isSymbolicLink()) throw new Error("coverage must not be a symbolic link.");
    if (!info.isDirectory()) throw new Error("coverage must be a directory.");
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
    await makeDirectory(directory, {
      recursive: true,
    });
    await makeDirectory(cacheDirectory, {
      recursive: true,
    });
    return directory;
  }
  try {
    const info = await inspectPath(cacheDirectory);
    if (info.isSymbolicLink()) throw new Error("coverage/cache must not be a symbolic link.");
    if (!info.isDirectory()) throw new Error("coverage/cache must be a directory.");
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
    await makeDirectory(cacheDirectory, {
      recursive: true,
    });
  }
  for (const entry of await readEntries(directory)) {
    if (
      entry === "eliware-test.log" ||
      entry === "cache" ||
      entry === "eliware-test.lock" ||
      entry === "eliware-test.lock.guard"
    )
      continue;
    await removePath(join(directory, entry), {
      recursive: true,
      force: true,
    });
  }
  return directory;
}
