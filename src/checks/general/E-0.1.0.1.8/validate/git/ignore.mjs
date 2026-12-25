import validateGitIgnoreProbes from "./ignore/probes.mjs";
import validateGitIgnoreRequiredRules from "./ignore/rules.mjs";

export default async function validateGitIgnore(root, runGit, readText) {
  return [
    ...(await validateGitIgnoreRequiredRules(root, readText)),
    ...(await validateGitIgnoreProbes(root, runGit)),
  ];
}
