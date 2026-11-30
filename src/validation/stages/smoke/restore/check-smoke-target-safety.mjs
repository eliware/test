import assertSmokePackageParents from "../assert-smoke-package-parents.mjs";
import isInsideNodeModules from "./is-inside-node-modules.mjs";

export default async function checkSmokeTargetSafety(state, entry, fs) {
  if (state.targetRoot && state.packageName && isInsideNodeModules(state.targetRoot, entry.path))
    await assertSmokePackageParents(state.targetRoot, state.packageName, fs.lstat);
}
