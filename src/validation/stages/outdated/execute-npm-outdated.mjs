import npmCommand from "../../shared/process/npm-command.mjs";
import runChild from "../../shared/process/run/child.mjs";

export default async function executeNpmOutdated(
  root,
  { env = process.env, execute = runChild, execPath = process.execPath } = {},
) {
  const [command, prefix] = npmCommand(env.npm_execpath ?? "", execPath, root);
  return execute(command, [...prefix, "outdated", "--json"], {
    cwd: root,
    detached: true,
    env: {
      ...env,
      npm_config_loglevel: "error",
    },
    maxOutputLength: 100_000,
  });
}
