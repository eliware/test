import resolveWorkflowPolicy from "../../../shared/workflow-policy.mjs";
import loadRepositoryRecord from "../load-repository-record.mjs";
import compareRepositoryRecord from "./compare-sql-repository-record.mjs";

export default async function validateSqlRepositoryRecord(root, packageJson, options) {
  const result = await loadRepositoryRecord(root, packageJson, options);
  if (!result.available && process.env.GITHUB_ACTIONS !== "true") options?.onUnavailable?.();
  const visibilityErrors = [];
  if (
    result.available &&
    !result.record &&
    !result.error &&
    /^@eliware\/[^/]+$/u.test(packageJson?.name ?? "")
  )
    visibilityErrors.push("SQL repository record was not found.");
  if (result.record) {
    const expected = resolveWorkflowPolicy(packageJson).visibility;
    if (result.record.visibility !== expected)
      visibilityErrors.push(
        `SQL repository visibility must be ${expected}; received ${["public", "private", "internal"].includes(result.record.visibility) ? result.record.visibility : "unsupported"}.`,
      );
  }
  return [
    ...visibilityErrors,
    ...(result.error ? [result.error] : []),
    ...compareRepositoryRecord(packageJson, result),
  ];
}
