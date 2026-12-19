import { dirname } from "node:path";
import removeCapturedPath from "./remove-captured-path.mjs";
export default async function restoreCapturedSmokePath(entry, fs) {
  await removeCapturedPath(entry.path, fs);
  if (entry.type === "missing") return;
  await fs.mkdir(dirname(entry.path), {
    recursive: true,
  });
  if (entry.type === "symlink") await fs.symlink(entry.target, entry.path, entry.linkType);
  if (entry.type === "file") {
    await fs.writeFile(entry.path, entry.data);
    await fs.chmod(entry.path, entry.mode);
  }
  if (entry.type === "directory") {
    await fs.cp(entry.snapshot, entry.path, {
      recursive: true,
      verbatimSymlinks: true,
    });
    await fs.chmod(entry.path, entry.mode);
  }
}
