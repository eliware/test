import { beforeEach, expect, jest, test } from "@jest/globals";

const validatePackageLock = jest.fn();
jest.unstable_mockModule(
  "../../../src/checks/general/E-0.1.0.1.1/validate/package/lock.mjs",
  () => ({
    default: validatePackageLock,
  }),
);
const { ruleId, default: run } = await import("../../../src/checks/general/E-0.1.0.1.14.mjs");
beforeEach(() => validatePackageLock.mockReset());

test("reports lockfile validation errors under its own rule", async () => {
  validatePackageLock.mockResolvedValue(["package-lock.json must exist and contain valid JSON."]);
  await expect(run({ root: "missing", packageJson: {} })).resolves.toEqual({
    ruleId,
    status: "fail",
    message: "package-lock.json must exist and contain valid JSON.",
  });
});

test("passes when lockfile validation succeeds", async () => {
  validatePackageLock.mockResolvedValue([]);
  await expect(run({ root: "/repo", packageJson: { name: "@eliware/example" } })).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});

test("uses the default context and dependency reader", async () => {
  validatePackageLock.mockResolvedValue(["invalid lock"]);
  await expect(run()).resolves.toMatchObject({ ruleId, status: "fail" });
  expect(validatePackageLock).toHaveBeenCalledWith(process.cwd(), undefined, {});
});
