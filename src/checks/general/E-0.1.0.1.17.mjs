import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateApplicationLayout from "./E-0.1.0.1.17/validate/application/layout/application.mjs";
export const ruleId = "E-0.1.0.1.17";
export const focusedSafe = true;
export default async function run(context = {}) {
  const errors = await validateApplicationLayout(context);
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
