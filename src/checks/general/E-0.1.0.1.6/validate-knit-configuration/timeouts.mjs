import validateDeploymentTimeout from "./deployment/timeouts.mjs";
export default function validateDeploymentTimeouts(document) {
  const errors = [];
  const deployments = document?.on?.push?.deployments;
  if (deployments !== undefined) {
    if (!Array.isArray(deployments))
      errors.push(".knit/deploy.yaml push deployments must be an array.");
    else checkTimeouts(deployments, ".knit/deploy.yaml deployment", errors);
  }
  const tagActions = document?.on?.tags;
  if (tagActions !== undefined) {
    if (
      !tagActions ||
      typeof tagActions !== "object" ||
      Array.isArray(tagActions) ||
      !Object.keys(tagActions).length
    )
      errors.push(".knit/deploy.yaml tags must be a nonempty mapping.");
    else
      for (const [tag, action] of Object.entries(tagActions)) {
        if (!/^v\*?$/u.test(tag)) errors.push(`.knit/deploy.yaml tag ${tag} must use v or v*.`);
        if (!Array.isArray(action?.deployments)) {
          errors.push(`.knit/deploy.yaml tag ${tag} deployments must be an array.`);
          continue;
        }
        checkTimeouts(action.deployments, `.knit/deploy.yaml tag ${tag} deployment`, errors);
      }
  }
  return errors;
}
function checkTimeouts(deployments, label, errors) {
  deployments.forEach((deployment, index) => {
    const name = `${label} ${index + 1}`;
    if (
      typeof deployment?.target !== "string" ||
      !deployment.target.trim() ||
      typeof deployment?.cwd !== "string" ||
      !deployment.cwd.startsWith("/") ||
      !Object.hasOwn(deployment, "commands")
    )
      errors.push(`${name} must define a target, absolute cwd, and commands.`);
    errors.push(...validateDeploymentTimeout(deployment, name));
  });
}
