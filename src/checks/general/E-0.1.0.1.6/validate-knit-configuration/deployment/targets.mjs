const retiredTarget = "dev";

export default function validateDeploymentTargets(document) {
  const errors = [];
  addTargetErrors(document?.on?.push?.deployments, ".knit/deploy.yaml push", errors);
  const tagActions = document?.on?.tags;
  if (tagActions && typeof tagActions === "object" && !Array.isArray(tagActions))
    for (const [tag, action] of Object.entries(tagActions))
      addTargetErrors(action?.deployments, `.knit/deploy.yaml tag ${tag}`, errors);
  return errors;
}

function addTargetErrors(deployments, event, errors) {
  if (!Array.isArray(deployments)) return;
  deployments.forEach((deployment, index) => {
    if (deployment?.target === retiredTarget)
      errors.push(`${event} deployment ${index + 1} uses retired target "${retiredTarget}".`);
  });
}
