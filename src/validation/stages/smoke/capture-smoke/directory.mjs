import { join } from "node:path";
import { createHash } from "node:crypto";
import copySmokeDirectory from "./directory/copy.mjs";
export default async function captureSmokeDirectory(path, storage, fs) {
  const { mode } = await fs.lstat(path);
  const id = createHash("sha256").update(path).digest("hex").slice(0, 16);
  const snapshot = join(storage, `${id}-directory`);
  await copySmokeDirectory(path, snapshot, fs);
  return { path, type: "directory", mode, snapshot };
}
