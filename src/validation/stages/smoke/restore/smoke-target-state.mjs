import { cp, mkdir, rm, symlink, writeFile, chmod, lstat, unlink } from "node:fs/promises";
import restoreSmokeTargetEntries from "./smoke-target-entry/restore-entries.mjs";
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
  await restoreSmokeTargetEntries(state, fs);
  await fs.rm(state.storage, {
    recursive: true,
    force: true,
  });
}
