import validateCanonicalPublisherWorkflow from "../../../shared/publish-workflow/validate/canonical-publisher-workflow.mjs";
export default async function validateGhcrPublishWorkflow(inventory, packageJson) {
  if (!inventory?.files) return ["Repository files could not be inspected."];
  try {
    if (!(await inventory.files("all")).includes("Dockerfile"))
      return ["Repository root must contain Dockerfile."];
    return await validateCanonicalPublisherWorkflow(
      inventory,
      "ghcr-published",
      undefined,
      packageJson,
    );
  } catch (error) {
    return [`Repository files could not be inspected: ${error.message}`];
  }
}
