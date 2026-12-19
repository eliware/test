import { expect, test } from "@jest/globals";
import isWorkspaceValidationScript from "../../../../../../src/checks/general/E-0.1.0.1.17/validate/code/is-validation-script.mjs";

test.each([
  ["test", "eliware-test", true],
  ["format:check", "eliware-test --format-check", true],
  ["test", "eliware-test --threads=2", true],
  ["test", "eliware-test && node -e 'work()'", false],
  ["test", null, false],
  ["report", "eliware-test", true],
  ["report", "node -e work()", false],
  ["report", "installed-tool --help", true],
  ["report", "unknown-tool --help", false],
  ["report", "installed-tool $(work)", false],
  ["report", "node --version", false],
])("recognizes shared validation scripts", (name, command, expected) => {
  expect(
    isWorkspaceValidationScript(name, command, { devDependencies: { "installed-tool": "1" } }),
  ).toBe(expected);
});

test("handles scripts without dependency metadata", () => {
  expect(isWorkspaceValidationScript("report", "unknown-tool")).toBe(false);
  expect(isWorkspaceValidationScript("", "eliware-test")).toBe(false);
});
