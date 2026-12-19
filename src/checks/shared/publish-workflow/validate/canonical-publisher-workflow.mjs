import { readFileSync } from "node:fs";
import readCanonicalOrder from "../../../../validation/shared/conventions/read-canonical-order.mjs";
import validateNpmPublishPermissions from "./npm-publish-permissions.mjs";
import validateGhcrAuthentication from "./ghcr-authentication.mjs";
import resolveWorkflowPolicy from "../../workflow-policy.mjs";
const workflowDirectory = new URL("../../../../../specs/workflows/", import.meta.url);
export default async function validateCanonicalPublisherWorkflow(
  inventory,
  profile,
  readCanonical = (url) => readFileSync(url, "utf8"),
  packageJson,
) {
  const file =
    profile === "ghcr-published" && resolveWorkflowPolicy(packageJson).privateRepo
      ? "ghcr-private.yaml"
      : readCanonicalOrder("publication-workflow.yaml").workflowFiles[profile];
  if (!file) return [`Unsupported publisher profile: ${profile}.`];
  const workflowFile = readCanonicalOrder("publication-workflow.yaml").workflowFiles[profile];
  const path = `.github/workflows/${workflowFile}`;
  if (!inventory?.files || !inventory.readText) return [`${path} could not be inspected.`];
  try {
    if (!(await inventory.files("all")).includes(path)) return [`${path} is required.`];
    const actual = await inventory.readText(path);
    const expected = await readCanonical(new URL(file, workflowDirectory));
    if (profile === "npm-published") {
      const workflowPath = `specs/workflows/${file}`;
      const errors = validateNpmPublishPermissions(expected, workflowPath);
      if (errors.length) return errors;
    }
    if (profile === "ghcr-published") {
      const workflowPath = `specs/workflows/${file}`;
      const errors = validateGhcrAuthentication(expected, workflowPath);
      if (errors.length) return errors;
    }
    return actual === expected
      ? []
      : [`${path} must match the bundled Eliware Test file specs/workflows/${file} byte for byte.`];
  } catch (error) {
    return [`${path} could not be inspected: ${error.message}`];
  }
}
