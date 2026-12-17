import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateDatabaseEnvironment from "./E-0.1.13.1.0/validate-environment.mjs";

export const ruleId = "E-0.1.13.1.0";
export default async function run(context = {}) {
  const errors = await validateDatabaseEnvironment(context);
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
