import npmCommand from "../../shared/process/npm-command.mjs";
import runChild from "../../shared/process/run/child.mjs";

export default async function executeNpmOutdated(
  root,
  {
    env = process.env,
    execute = runChild,
    platform = process.platform,
    execPath = process.execPath,
  } = {},
) {
  const [command, prefix] = npmCommand(
    platform,
    env.npm_execpath ?? "",
    execPath,
    undefined,
    root,
    env.PATH ?? env.Path,
  );
  return execute(command, [...prefix, "outdated", "--json"], {
    cwd: root,
    detached: platform !== "win32",
    env: {
      ...env,
      npm_config_loglevel: "error",
    },
    maxOutputLength: 100_000,
  });
}
