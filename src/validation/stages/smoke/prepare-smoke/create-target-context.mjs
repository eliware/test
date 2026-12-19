import resolveBinNames from "./bin-names.mjs";

export default function createSmokeTargetContext(
  targetRoot,
  assertTargetIdentity,
  packageJson,
  env,
) {
  return {
    targetRoot,
    assertTargetIdentity,
    binNames: resolveBinNames(packageJson),
    childEnv: {
      ...env,
    },
  };
}
