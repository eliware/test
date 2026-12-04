import validateSqlRepositoryRecordMetadata from "./sql-repository-record/metadata.mjs";

export default function compareSqlRepositoryRecord(packageJson, result) {
  if (!result.available || !result.record) return [];
  return validateSqlRepositoryRecordMetadata(packageJson, result.record);
}
