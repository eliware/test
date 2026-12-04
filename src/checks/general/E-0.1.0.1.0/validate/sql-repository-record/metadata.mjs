import sqlRepositoryExemptionsMatch from "./exemptions.mjs";

function isStringList(value) {
  return Array.isArray(value) && value.every((item) => typeof item === "string" && item.trim());
}

function sameSet(actual, expected) {
  if (!isStringList(actual) || !isStringList(expected) || actual.length !== expected.length)
    return false;
  const sortedActual = [...actual].sort();
  const sortedExpected = [...expected].sort();
  return sortedActual.every((item, index) => item === sortedExpected[index]);
}

export default function validateSqlRepositoryRecordMetadata(packageJson, record) {
  if (
    typeof record.id !== "string" ||
    !/^E-\d+$/u.test(record.id) ||
    typeof record.repository !== "string" ||
    !/^eliware\/[^/]+$/u.test(record.repository) ||
    typeof record.description !== "string" ||
    !record.description.trim() ||
    !isStringList(record.keywords) ||
    !isStringList(record.profiles) ||
    !Array.isArray(record.exemptions)
  )
    return ["The SQL repository record has invalid identity metadata."];
  const errors = [];
  if (packageJson?.eliware?.id !== record.id)
    errors.push("package.json.eliware.id must match the SQL repository record.");
  if (packageJson?.description !== record.description)
    errors.push("package.json.description must match the SQL repository record.");
  if (!sameSet(packageJson?.keywords, record.keywords))
    errors.push("package.json.keywords must match the SQL repository record.");
  if (!sameSet(packageJson?.eliware?.apply, record.profiles))
    errors.push("package.json.eliware.apply must match the SQL repository record.");
  if (!sqlRepositoryExemptionsMatch(packageJson, record))
    errors.push("package.json.eliware.exempt must match the SQL repository record exemptions.");
  return errors;
}
