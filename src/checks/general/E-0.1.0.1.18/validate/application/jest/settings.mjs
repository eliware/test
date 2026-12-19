import validateJestSettings from "../../jest/settings.mjs";
import validateJestCoverageThreshold from "../../jest/coverage-threshold.mjs";
export default function validateJestConfiguration(packageJson) {
  const jest = packageJson.jest;
  if (!jest || typeof jest !== "object" || Array.isArray(jest))
    return ["package.json must define Jest configuration."];
  return [...validateJestSettings(jest), ...validateJestCoverageThreshold(jest.coverageThreshold)];
}
