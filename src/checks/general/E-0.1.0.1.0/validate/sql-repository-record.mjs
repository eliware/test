import loadRepositoryRecord from "../load-repository-record.mjs";
import compareRepositoryRecord from "./compare-sql-repository-record.mjs";

export default async function validateSqlRepositoryRecord(root, packageJson, options) {
  const result = await loadRepositoryRecord(root, packageJson, options);
  return [...(result.error ? [result.error] : []), ...compareRepositoryRecord(packageJson, result)];
}
