import { beforeAll as setupEnvironment, afterAll as restoreEnvironment } from "@jest/globals";
import { expect, jest, test } from "@jest/globals";
const loadRepositoryRecord = jest.fn();
const compareSqlRepositoryRecord = jest.fn();
jest.unstable_mockModule(
  "../../../../../src/checks/general/E-0.1.0.1.0/load-repository-record.mjs",
  () => ({ default: loadRepositoryRecord }),
);
jest.unstable_mockModule(
  "../../../../../src/checks/general/E-0.1.0.1.0/validate/compare-sql-repository-record.mjs",
  () => ({ default: compareSqlRepositoryRecord }),
);
const validateSqlRepositoryRecord = (
  await import("../../../../../src/checks/general/E-0.1.0.1.0/validate/sql-repository-record.mjs")
).default;
test("reports lookup failures and metadata differences", async () => {
  const result = { available: true, record: null, error: "SQL access failed" };
  loadRepositoryRecord.mockResolvedValue(result);
  compareSqlRepositoryRecord.mockReturnValue(["metadata differs"]);
  await expect(validateSqlRepositoryRecord("repo", {})).resolves.toEqual([
    "SQL access failed",
    "metadata differs",
  ]);
  expect(compareSqlRepositoryRecord).toHaveBeenCalledWith({}, result);
});
test("returns successful comparisons", async () => {
  loadRepositoryRecord.mockResolvedValue({ available: false, record: null, error: null });
  compareSqlRepositoryRecord.mockReturnValue([]);
  await expect(validateSqlRepositoryRecord("repo", {})).resolves.toEqual([]);
});

test("reports missing records and notifies callers when local SQL is unavailable", async () => {
  const onUnavailable = jest.fn();
  compareSqlRepositoryRecord.mockReturnValue([]);
  loadRepositoryRecord.mockResolvedValue({ available: true, record: null, error: null });
  await expect(
    validateSqlRepositoryRecord("repo", { name: "@eliware/example" }, { onUnavailable }),
  ).resolves.toEqual(["SQL repository record was not found."]);
  await expect(validateSqlRepositoryRecord("repo", {})).resolves.toEqual([]);
  loadRepositoryRecord.mockResolvedValue({ available: false, record: null, error: null });
  await validateSqlRepositoryRecord("repo", {}, { onUnavailable });
  expect(onUnavailable).toHaveBeenCalledTimes(1);
});
test("compares SQL visibility with the profile", async () => {
  const pkg = { eliware: { apply: ["general", "private"] } };
  compareSqlRepositoryRecord.mockReturnValue([]);
  loadRepositoryRecord.mockResolvedValue({ record: { visibility: "private" } });
  await expect(validateSqlRepositoryRecord("repo", pkg)).resolves.toEqual([]);
  loadRepositoryRecord.mockResolvedValue({ record: { visibility: "public" } });
  await expect(validateSqlRepositoryRecord("repo", pkg)).resolves.toEqual([
    "SQL repository visibility must be private; received public.",
  ]);
  loadRepositoryRecord.mockResolvedValue({ record: { visibility: null } });
  await expect(validateSqlRepositoryRecord("repo", pkg)).resolves.toEqual([
    "SQL repository visibility must be private; received unsupported.",
  ]);
});

let originalActions;
setupEnvironment(() => {
  originalActions = process.env.GITHUB_ACTIONS;
  process.env.GITHUB_ACTIONS = "false";
});
restoreEnvironment(() => {
  if (originalActions === undefined) delete process.env.GITHUB_ACTIONS;
  else process.env.GITHUB_ACTIONS = originalActions;
});
