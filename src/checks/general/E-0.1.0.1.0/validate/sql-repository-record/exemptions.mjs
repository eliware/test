function normalizeExemption(entry) {
  const value = { ...entry };
  value.approvalTimestamp = Date.parse(value.approvalTimestamp);
  value.paths = [...(value.paths ?? [])].sort();
  value.advisories = [...(value.advisories ?? [])].sort();
  return value;
}

function sameValue(actual, expected) {
  if (Array.isArray(actual) || Array.isArray(expected)) {
    if (!Array.isArray(actual) || !Array.isArray(expected) || actual.length !== expected.length)
      return false;
    return actual.every((value, index) => sameValue(value, expected[index]));
  }
  if (actual && expected && typeof actual === "object" && typeof expected === "object") {
    const actualKeys = Object.keys(actual).sort();
    const expectedKeys = Object.keys(expected).sort();
    return (
      actualKeys.length === expectedKeys.length &&
      actualKeys.every(
        (key, index) => key === expectedKeys[index] && sameValue(actual[key], expected[key]),
      )
    );
  }
  return actual === expected;
}

export default function sqlRepositoryExemptionsMatch(packageJson, record) {
  const packageExemptions = packageJson?.eliware?.exempt ?? [];
  const sqlExemptions = record.exemptions ?? [];
  if (!Array.isArray(packageExemptions) || !Array.isArray(sqlExemptions)) return false;
  const sortByRuleId = (left, right) => String(left.ruleId).localeCompare(String(right.ruleId));
  const packageValues = packageExemptions.map(normalizeExemption).sort(sortByRuleId);
  const sqlValues = sqlExemptions.map(normalizeExemption).sort(sortByRuleId);
  return sameValue(packageValues, sqlValues);
}
