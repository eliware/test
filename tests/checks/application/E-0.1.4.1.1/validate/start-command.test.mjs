import { expect, jest, test } from "@jest/globals";
const validateEntrypointStartCommand = jest.fn(() => "delegated result");
jest.unstable_mockModule(
  "../../../../../src/checks/application/E-0.1.4.1.1/validate/entrypoint/start-command.mjs",
  () => ({ default: validateEntrypointStartCommand }),
);
const validateStartCommand = (
  await import("../../../../../src/checks/application/E-0.1.4.1.1/validate/start-command.mjs")
).default;

test("delegates package metadata and entrypoint targets to the detailed validator", () => {
  const packageJson = { scripts: { start: "node bin/app.mjs" } };
  const targets = ["bin/app.mjs"];
  expect(validateStartCommand(packageJson, targets)).toBe("delegated result");
  expect(validateEntrypointStartCommand).toHaveBeenCalledWith(packageJson, targets);
});
