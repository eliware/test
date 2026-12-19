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
  let visibilitySkipped = false;
  failures.push(
    ...(await validateSqlRepositoryRecord(root, context.packageJson, {
      onUnavailable: () => {
        visibilitySkipped = true;
      },
    })),
  );
  if (failures.length) return fail(ruleId, failures.join("\n"));
  if (visibilitySkipped)
    return {
      ruleId,
      status: "warning",
      message: "SQL is unavailable. The repository visibility check was skipped.",
    };
  return pass(ruleId);
}
