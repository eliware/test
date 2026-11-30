import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateYamlLineCounts from "./E-0.1.0.1.4.0/validate-yaml-line-counts.mjs";
export const ruleId = "E-0.1.0.1.4.0";
export default async function run(context = {}) {
  const errors = await validateYamlLineCounts(context.repositoryInventory);
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
