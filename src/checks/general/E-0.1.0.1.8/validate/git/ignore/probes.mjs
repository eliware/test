import compareRequiredIgnoreProbes from "./probes/compare-required-probes.mjs";
import runRequiredIgnoreProbes from "./probes/run-required-probes.mjs";
export default async function validateGitIgnoreProbes(root, runGit) {
  const { errors, ignored } = await runRequiredIgnoreProbes(root, runGit);
  if (errors.length) return errors;
  return compareRequiredIgnoreProbes(ignored);
}
