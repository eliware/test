import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateWorkspaceLayout from "./E-0.1.2.1.1/validate-layout.mjs";
export const ruleId = "E-0.1.2.1.1";
export const focusedSafe = true;
export default async function run(context) {
  const errors = await validateWorkspaceLayout(context);
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
