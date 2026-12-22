import isProhibitedNpmOrGhcrPublishCommand from "../../../shared/is/prohibited-npm-or-ghcr-publish-command.mjs";
import validateNpmRunCommand from "../../../shared/package-scripts/validate/npm-run-command.mjs";
export default function validateDeploymentCommand(command, label, position, packageJson) {
  if (isProhibitedNpmOrGhcrPublishCommand(command))
    return [`${label} must not publish npm packages or GHCR images.`];
  if (["git pull", "npm ci", "npm test"].includes(command)) return [];
  return validateNpmRunCommand(command, packageJson, `${label} command ${position + 1}`);
}
