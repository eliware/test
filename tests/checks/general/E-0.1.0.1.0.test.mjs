import { beforeEach, expect, jest, test } from "@jest/globals";
const validateProfileDocumentPairs = jest.fn();
const validateSqlRepositoryRecord = jest.fn();
jest.unstable_mockModule(
  "../../../src/checks/general/E-0.1.0.1.0/validate/profile-document-pairs.mjs",
  () => ({
    validateProfileDocumentPairs,
    default: validateProfileDocumentPairs,
  }),
);
jest.unstable_mockModule(
  "../../../src/checks/general/E-0.1.0.1.0/validate/sql-repository-record.mjs",
  () => ({
    validateSqlRepositoryRecord,
    default: validateSqlRepositoryRecord,
  }),
);
const { ruleId } = await import("../../../src/checks/general/E-0.1.0.1.0.mjs"),
  run = (await import("../../../src/checks/general/E-0.1.0.1.0.mjs")).default;
const packageJson = {
  name: "@eliware/example",
  eliware: {
    id: "E-1",
    apply: ["general"],
  },
};
beforeEach(() => {
  validateProfileDocumentPairs.mockReset().mockResolvedValue([]);
  validateSqlRepositoryRecord.mockReset().mockResolvedValue([]);
});
test("passes when metadata and optional repository data are valid", async () => {
  await expect(
    run({
      root: "repo",
      packageJson,
    }),
  ).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
  expect(validateSqlRepositoryRecord).toHaveBeenCalledWith("repo", packageJson, expect.any(Object));
});
test("uses the current directory when context has no root", async () => {
  await run({
    packageJson,
  });
  expect(validateSqlRepositoryRecord).toHaveBeenCalledWith(
    process.cwd(),
    packageJson,
    expect.any(Object),
  );
});
test("uses default context values when the rule receives no argument", async () => {
  await run();
  expect(validateSqlRepositoryRecord).toHaveBeenCalledWith(
    process.cwd(),
    undefined,
    expect.any(Object),
  );
});

test("reports a skipped local visibility check without failing", async () => {
  validateSqlRepositoryRecord.mockImplementation(async (_root, _pkg, options) => {
    options.onUnavailable();
    return [];
  });
  await expect(run({ packageJson })).resolves.toMatchObject({
    status: "warning",
    message: expect.stringContaining("visibility check was skipped"),
  });
});
test("reports invalid SQL repository data and comparison errors", async () => {
  validateSqlRepositoryRecord.mockResolvedValue(["invalid SQL result", "metadata mismatch"]);
  const result = await run({
    root: "repo",
    packageJson,
  });
  expect(result.status).toBe("fail");
  expect(result.message).toContain("invalid SQL result");
  expect(result.message).toContain("metadata mismatch");
});
test("reports invalid Eliware metadata", async () => {
  const result = await run({
    packageJson: {
      eliware: {
        apply: ["general"],
        extra: true,
      },
    },
  });
  expect(result).toMatchObject({
    status: "fail",
  });
  expect(result.message).toContain("ordered keys");
});
