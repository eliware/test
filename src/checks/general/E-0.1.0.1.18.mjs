import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateApplicationJestPolicy from "./E-0.1.0.1.18/validate/application/jest/policy.mjs";
import hasWorkspaceCode from "./E-0.1.0.1.17/validate/code/has-code.mjs";
export const ruleId = "E-0.1.0.1.18";
export default async function run(context = {}) {
  const profiles = context.packageJson?.eliware?.apply ?? [];
  if (!profiles.includes("application") && !profiles.includes("library")) {
    if (!context.repositoryInventory) return fail(ruleId, "Repository inventory is required.");
    const entries = await context.repositoryInventory.entries();
    if (!hasWorkspaceCode(entries, context.packageJson)) return pass(ruleId);
  }
  const errors = await validateApplicationJestPolicy(context);
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
