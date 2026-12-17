import { expect, test } from "@jest/globals";
import isWorkspaceValidationScript from "../../../src/checks/workspace/is-workspace-validation-script.mjs";

test.each([
  ["test", "eliware-test", true],
  ["format:check", "eliware-test --format-check", true],
  ["test", "eliware-test --threads=2", true],
  ["test", "eliware-test && node -e 'work()'", false],
  ["test", null, false],
  ["report", "eliware-test", false],
])("recognizes shared validation scripts", (name, command, expected) => {
  expect(isWorkspaceValidationScript(name, command)).toBe(expected);
});
