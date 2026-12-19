import loadRepositoryRecord from "../load-repository-record.mjs";
import compareRepositoryRecord from "./compare-sql-repository-record.mjs";

export default async function validateSqlRepositoryRecord(root, packageJson, options) {
  const result = await loadRepositoryRecord(root, packageJson, options);
  const recordErrors = [];
  if (
    result.available &&
    !result.record &&
    !result.error &&
    /^@eliware\/[^/]+$/u.test(packageJson?.name ?? "")
  )
    recordErrors.push("SQL repository record was not found.");
  return [
    ...recordErrors,
    ...(result.error ? [result.error] : []),
    ...compareRepositoryRecord(packageJson, result),
  ];
}
