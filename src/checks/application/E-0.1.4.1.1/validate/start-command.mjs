import validateEntrypointStartCommand from "./entrypoint/start-command.mjs";

export default function validateStartCommand(packageJson, targets) {
  return validateEntrypointStartCommand(packageJson, targets);
}
