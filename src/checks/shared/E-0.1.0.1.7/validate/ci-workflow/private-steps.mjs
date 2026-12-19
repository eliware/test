import validateWorkflowStepFields from "../workflow/step/fields.mjs";
import validateApprovedPreInstallSteps from "../workflow/command-restrictions/approved-pre-install-steps.mjs";
import validatePostTestSteps from "../workflow/command-restrictions/post-test-steps.mjs";
import findProhibitedPublishSteps from "../workflow/command-restrictions/prohibited-publish-steps.mjs";

export default function validatePrivateSteps(steps, packageJson = {}) {
  const checkout = steps.findIndex((step) => step?.uses === "actions/checkout@v7");
  const ci = steps.findIndex((step) => step?.run === "npm ci");
  const test = steps.findIndex((step) => step?.run === "npm test");
  const errors = validateWorkflowStepFields(steps);
  if (
    checkout < 0 ||
    ci <= checkout ||
    test !== ci + 1 ||
    steps.filter((step) => step?.uses === "actions/checkout@v7").length !== 1 ||
    steps.filter((step) => step?.run === "npm ci").length !== 1 ||
    steps.filter((step) => step?.run === "npm test").length !== 1
  )
    errors.push("ci.yaml must use checkout v7, npm ci, then npm test.");
  for (const step of steps.slice(0, Math.max(ci, 0))) {
    if (step?.uses === "actions/setup-node@v7" || step?.run === "npm -g install npm@latest")
      errors.push("ci.yaml private runners must use their installed Node.js and npm.");
  }
  errors.push(
    ...validateApprovedPreInstallSteps(steps, ci),
    ...findProhibitedPublishSteps(steps),
    ...validatePostTestSteps(steps, test, packageJson),
  );
  return errors;
}
