import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateEliwareMetadata from "./E-0.1.0.1.0/validate/eliware/metadata.mjs";
import validateProfileDocumentPairs from "./E-0.1.0.1.0/validate/profile-document-pairs.mjs";
import validateSqlRepositoryRecord from "./E-0.1.0.1.0/validate/sql-repository-record.mjs";
export const ruleId = "E-0.1.0.1.0";
export default async function run(context = {}) {
  const failures = [...validateEliwareMetadata(context.packageJson)];
  const root = context.root ?? process.cwd();
  failures.push(...(await validateProfileDocumentPairs()));
  failures.push(...(await validateSqlRepositoryRecord(root, context.packageJson)));
  if (failures.length) return fail(ruleId, failures.join("\n"));
  return pass(ruleId);
}
