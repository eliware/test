import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateApplicationJestPolicy from "../application/E-0.1.4.1.3/validate/application/jest/policy.mjs";
import hasWorkspaceCode from "./has-workspace-code.mjs";
export const ruleId = "E-0.1.2.1.2";
export default async function run(context) {
  const entries = await context.repositoryInventory.entries();
  const errors = hasWorkspaceCode(entries, context.packageJson)
    ? await validateApplicationJestPolicy(context)
    : [];
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
