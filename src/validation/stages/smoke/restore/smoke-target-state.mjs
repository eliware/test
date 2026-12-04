import { cp, mkdir, rm, symlink, writeFile, chmod, lstat, unlink } from "node:fs/promises";
import restoreSmokeTargetEntry from "./smoke-target-entry/entry.mjs";
const defaultFs = {
  cp,
  mkdir,
  rm,
  symlink,
  writeFile,
  chmod,
  lstat,
  unlink,
};
export default async function restoreSmokeTargetState(state, fs = defaultFs) {
  if (state?.error) throw new Error(state.error);
  const failures = [];
  for (const entry of [...state.entries].reverse()) {
    try {
      await restoreSmokeTargetEntry(state, entry, fs);
    } catch (error) {
      failures.push(`${entry.path}: ${error.message}`);
    }
  }
  if (failures.length)
    throw new Error(
      `Could not fully restore smoke target: ${failures.join("; ")}. Snapshots remain at ${state.storage}.`,
    );
  await fs.rm(state.storage, {
    recursive: true,
    force: true,
  });
}
