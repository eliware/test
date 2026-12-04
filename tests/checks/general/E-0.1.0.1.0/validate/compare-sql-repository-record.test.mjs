import { expect, jest, test } from "@jest/globals";
const validateMetadata = jest.fn();
jest.unstable_mockModule(
  "../../../../../src/checks/general/E-0.1.0.1.0/validate/sql-repository-record/metadata.mjs",
  () => ({ default: validateMetadata }),
);
const compareSqlRepositoryRecord = (
  await import("../../../../../src/checks/general/E-0.1.0.1.0/validate/compare-sql-repository-record.mjs")
).default;
test("skips comparison when the CLI or database record is unavailable", () => {
  expect(compareSqlRepositoryRecord({}, { available: false, record: null })).toEqual([]);
  expect(compareSqlRepositoryRecord({}, { available: true, record: null })).toEqual([]);
  expect(validateMetadata).not.toHaveBeenCalled();
});
test("compares package metadata with an available SQL record", () => {
  validateMetadata.mockReturnValue(["metadata mismatch"]);
  const result = { available: true, record: { id: "E-1" } };
  expect(compareSqlRepositoryRecord({}, result)).toEqual(["metadata mismatch"]);
  expect(validateMetadata).toHaveBeenCalledWith({}, result.record);
});
