import npmCommand from "../../shared/process/npm-command.mjs";
export default function resolveAuditExecutable({
  env = process.env,
  execPath = process.execPath,
  root = process.cwd(),
} = {}) {
  return npmCommand(env.npm_execpath ?? "", execPath, root);
}
