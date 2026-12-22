import executeNpmOutdated from "./execute-npm-outdated.mjs";
import listOutdatedPackages from "./list-outdated-packages.mjs";
import parseNpmOutdatedResponse from "./parse-npm-outdated/response.mjs";
export default async function runNpmOutdated(
  root,
  { env = process.env, execute, execPath = process.execPath } = {},
) {
  const output = await executeNpmOutdated(root, { env, execute, execPath });
  const dependencies = parseNpmOutdatedResponse(output, env);
  const ignored = env.ELIWARE_TEST_SMOKE_CANDIDATE;
  const outdated = listOutdatedPackages(dependencies, ignored);
  return {
    dependencies,
    outdated,
  };
}
