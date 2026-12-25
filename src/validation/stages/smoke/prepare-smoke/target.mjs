import loadSmokeTarget from "../load-smoke-target.mjs";
import createSmokeTargetContext from "./create-target-context.mjs";

export default async function prepareSmokeTarget({
  targetResolution,
  packageJson,
  env = process.env,
}) {
  const { targetRoot, assertIdentity } = targetResolution;
  const loadedTarget = await loadSmokeTarget(targetRoot, packageJson?.name);
  if (loadedTarget.error) return loadedTarget;
  return createSmokeTargetContext(targetRoot, assertIdentity, packageJson, env);
}
