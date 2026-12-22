import validateDeploymentCommand from "./validate-deployment-command.mjs";
export default function validateCommandList(commands, index = 0, packageJson = {}) {
  const label = `.knit/deploy.yaml commands field ${index + 1}`;
  if (!Array.isArray(commands) || commands.some((command) => typeof command !== "string"))
    return [`${label} must be an array of strings.`];
  if (!commands.length) return [`${label} must contain at least one command.`];
  return commands.flatMap((command, position) =>
    validateDeploymentCommand(command, label, position, packageJson),
  );
}
