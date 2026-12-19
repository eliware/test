import validateGitIgnoreProbes from "./ignore/probes.mjs";
import validateGitIgnoreRequiredRules from "./ignore/required-rules.mjs";

export default async function validateGitIgnore(root, runGit, readText) {
  return [
    ...(await validateGitIgnoreRequiredRules(root, readText)),
    ...(await validateGitIgnoreProbes(root, runGit)),
  ];
}
