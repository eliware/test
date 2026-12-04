import assertSmokePackageParents from "../assert-smoke-package-parents.mjs";
import assertSmokePathParents from "./assert-smoke-path-parents.mjs";
import isInsideNodeModules from "./is-inside-node-modules.mjs";

export default async function checkSmokeTargetSafety(state, entry, fs) {
  if (!state.targetRoot) return;
  await assertSmokePathParents(state.targetRoot, entry.path, fs.lstat);
  if (state.packageName && isInsideNodeModules(state.targetRoot, entry.path))
    await assertSmokePackageParents(state.targetRoot, state.packageName, fs.lstat);
}
