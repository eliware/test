import { beforeEach, expect, jest, test } from "@jest/globals";
import { packageJson } from "../../../../test-fixtures/helpers/smoke-package.mjs";
const installSmokePackage = jest.fn();
const validateInstalledSmokePackage = jest.fn();
const runSmokeConsumerTest = jest.fn();
jest.unstable_mockModule(
  "../../../../src/validation/stages/smoke/install-smoke-candidate/package-install.mjs",
  () => ({ default: installSmokePackage }),
);
jest.unstable_mockModule(
  "../../../../src/validation/stages/smoke/install-smoke-candidate/installed-package.mjs",
  () => ({ default: validateInstalledSmokePackage }),
);
jest.unstable_mockModule(
  "../../../../src/validation/stages/smoke/install-smoke-candidate/consumer-test.mjs",
  () => ({ default: runSmokeConsumerTest }),
);
const installSmokeCandidate = (
  await import("../../../../src/validation/stages/smoke/install-smoke-candidate.mjs")
).default;

function options(overrides = {}) {
  return {
    targetRoot: "C:/consumer",
    packageJson,
    tarball: "candidate.tgz",
    run: jest.fn(),
    command: "npm",
    prefix: [],
    env: {},
    resolveModule: (specifier) => specifier,
    ...overrides,
  };
}

beforeEach(() => {
  installSmokePackage.mockReset().mockResolvedValue(undefined);
  validateInstalledSmokePackage.mockReset().mockResolvedValue(undefined);
  runSmokeConsumerTest.mockReset().mockResolvedValue(undefined);
});

test("checks target identity around install, validation, and consumer testing", async () => {
  const order = [];
  const assertTargetIdentity = jest.fn(async () => order.push("identity"));
  installSmokePackage.mockImplementation(async () => order.push("install"));
  validateInstalledSmokePackage.mockImplementation(async () => order.push("validate"));
  runSmokeConsumerTest.mockImplementation(async () => order.push("consumer"));
  await installSmokeCandidate(options({ assertTargetIdentity }));
  expect(order).toEqual(["identity", "install", "identity", "validate", "consumer"]);
  expect(installSmokePackage).toHaveBeenCalledWith(
    expect.objectContaining({ assertTargetIdentity, targetRoot: "C:/consumer" }),
  );
  expect(runSmokeConsumerTest).toHaveBeenCalledWith(
    expect.objectContaining({ assertTargetIdentity, targetRoot: "C:/consumer" }),
  );
});

test("propagates install failures and stops later stages", async () => {
  installSmokePackage.mockRejectedValue(new Error("install failed"));
  await expect(installSmokeCandidate(options())).rejects.toThrow("install failed");
  expect(validateInstalledSmokePackage).not.toHaveBeenCalled();
  expect(runSmokeConsumerTest).not.toHaveBeenCalled();
});

test("propagates installed-package validation failures before consumer testing", async () => {
  validateInstalledSmokePackage.mockRejectedValue(new Error("package invalid"));
  await expect(installSmokeCandidate(options())).rejects.toThrow("package invalid");
  expect(runSmokeConsumerTest).not.toHaveBeenCalled();
});

test("propagates consumer test failures", async () => {
  runSmokeConsumerTest.mockRejectedValue(new Error("consumer test failed"));
  await expect(installSmokeCandidate(options())).rejects.toThrow("consumer test failed");
});
