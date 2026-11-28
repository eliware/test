import createImplementationPlacementPolicy from "./implementation-placement/policy.mjs";
const modulePath = /\.(?:mjs|js|mts|ts|jsx|tsx|cjs|cts)$/iu;
export default function validateImplementationPlacement(files, profiles = [], packageJson = {}) {
  const isAllowed = createImplementationPlacementPolicy(profiles, packageJson);
  return files
    .filter((path) => modulePath.test(path) && !isAllowed(path))
    .map((path) => `${path} is an implementation module outside its allowed root.`);
}
