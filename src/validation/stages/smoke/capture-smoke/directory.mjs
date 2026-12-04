import { join } from "node:path";
export default async function captureSmokeDirectory(path, storage, fs) {
  const snapshot = join(storage, `${Math.random().toString(16).slice(2)}-directory`);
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
