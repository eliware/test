import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateWorkspaceLayout from "../general/E-0.1.0.1.17/validate/code/launcher-layout.mjs";
export const ruleId = "E-0.1.9.1.1";
export const focusedSafe = true;
export default async function run(context) {
  const errors = await validateWorkspaceLayout(context);
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
