import findPackageScriptValidatorPaths from "../../../../shared/package-scripts/validate/package-script-file-locations/find-package-script-validator-paths.mjs";
const allowedRoots = /^(?:src|bin|tests|test-fixtures|examples)\//u;
const generatedPath = /(?:^|\/)(?:\.git|node_modules|coverage|dist|build)(?:\/|$)/u;
export default function createImplementationPlacementPolicy(profiles, packageJson) {
  const discoveryRoots = [];
  if (profiles.includes("discord")) discoveryRoots.push("commands", "events");
  const validatorPaths = new Set(findPackageScriptValidatorPaths(packageJson));
  const allowedRootFiles = profiles.includes("web") ? new Set(["webpack.config.mjs"]) : new Set();
  const allowedDiscoveryPath = new RegExp(`^(?:${discoveryRoots.join("|")})/`, "u");
  return (path) =>
    ((profiles.includes("workspace") || profiles.includes("infrastructure")) &&
      path.startsWith("scripts/")) ||
    validatorPaths.has(path) ||
    allowedRootFiles.has(path) ||
    allowedRoots.test(path) ||
    allowedDiscoveryPath.test(path) ||
    generatedPath.test(path);
}
