import { execFile } from "node:child_process";
import semver from "semver";
import npmCommand from "../validation/shared/process/npm-command.mjs";
export default async function checkNpmVersion({
  executeProcess = execFile,
  env = process.env,
  workingDirectory = process.cwd(),
  execPath = process.execPath,
} = {}) {
  let output;
  try {
    const activeNpmPath = env?.npm_execpath;
    const [command, prefix] = npmCommand(activeNpmPath ?? "", execPath, workingDirectory);
    output = await new Promise((resolve, reject) => {
      executeProcess(
        command,
        [...prefix, "--version"],
        {
          encoding: "utf8",
          cwd: workingDirectory,
          env: {
            ...env,
          },
        },
        (error, stdout) => (error ? reject(error) : resolve(stdout)),
      );
    });
  } catch {
    return "Cannot determine the active npm version. Install npm 12 or later.";
  }
  const version = semver.valid(String(output).trim());
  if (!version) return "Cannot determine the active npm version. Install npm 12 or later.";
  if (semver.major(version) < 12) {
    return `npm 12 or later is required for validation. Found npm ${version}.`;
  }
  return null;
}
