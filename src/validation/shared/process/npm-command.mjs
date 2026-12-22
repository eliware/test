import { isAbsolute, resolve } from "node:path";
export default function npmCommand(
  npmExecPath = process.env.npm_execpath,
  execPath = process.execPath,
  workingDirectory = process.cwd(),
) {
  if (!npmExecPath) return ["npm", []];
  return [
    execPath,
    [isAbsolute(npmExecPath) ? npmExecPath : resolve(workingDirectory, npmExecPath)],
  ];
}
