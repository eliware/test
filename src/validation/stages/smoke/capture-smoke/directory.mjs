import { join } from "node:path";
import { createHash } from "node:crypto";
export default async function captureSmokeDirectory(path, storage, fs) {
  const id = createHash("sha256").update(path).digest("hex").slice(0, 16);
  const snapshot = join(storage, `${id}-directory`);
  await fs.cp(path, snapshot, {
    recursive: true,
    verbatimSymlinks: true,
  });
  return {
    path,
    type: "directory",
    snapshot,
  };
}
