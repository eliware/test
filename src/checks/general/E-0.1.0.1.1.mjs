import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validatePackageContract from "./E-0.1.0.1.1/validate/package/contract.mjs";
import validatePackageFiles from "./E-0.1.0.1.1/validate/package-files.mjs";
export const ruleId = "E-0.1.0.1.1";
export default async function run(context = {}, dependencies = {}) {
  const root = context.root ?? process.cwd();
  const errors = validatePackageContract(context.packageJson);
  errors.push(...(await validatePackageFiles(root, dependencies)));
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
