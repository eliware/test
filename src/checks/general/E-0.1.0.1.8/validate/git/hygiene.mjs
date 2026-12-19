import { defaultGitRunner } from "./default-runner.mjs";
import validateGitIgnore from "./ignore.mjs";
import validateNestedGitIgnoreFiles from "./ignore/nested-gitignore-files.mjs";
import validateTrackedPaths from "./tracked/paths.mjs";
export default async function validateGitHygiene(
  root,
  runGit = defaultGitRunner,
  { readText, isPathExempt } = {},
) {
  const errors = await validateGitIgnore(root, runGit, readText);
  errors.push(...(await validateNestedGitIgnoreFiles(root, runGit, isPathExempt)));
  errors.push(...(await validateTrackedPaths(root, runGit, isPathExempt)));
  return errors;
}
