import inspectSmokeTargetIdentity from "./identity.mjs";
import resolveSmokeTargetPaths from "./paths.mjs";
import validateSmokeTargetBoundary from "./target-boundary.mjs";
export default async function orchestrateSmokeTarget(root, target, inspect, resolvePath) {
  const paths = await resolveSmokeTargetPaths(root, target, resolvePath);
  if (paths.error) return paths;
  const boundaryError = validateSmokeTargetBoundary(paths.sourceRoot, paths.targetRoot);
  if (boundaryError) return { error: boundaryError };
  const identity = await inspectSmokeTargetIdentity(paths.targetRoot, inspect);
  if (identity.error) return identity;
  return {
    targetRoot: paths.targetRoot,
    assertIdentity: identity.assertIdentity,
  };
}
