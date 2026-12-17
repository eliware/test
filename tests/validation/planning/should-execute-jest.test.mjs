import { expect, test } from "@jest/globals";
import shouldExecuteJest from "../../../src/validation/planning/should-execute-jest.mjs";
test.each([
  [true, ["general", "application"], true],
  [true, ["general", "library"], true],
  [true, ["general", "web"], false],
  [true, ["general", "private"], false],
  [true, ["general", "workspace", "private"], false],
  [true, ["general", "infrastructure", "private"], false],
  [false, ["application"], false],
])("applies the Jest execution policy for %s and %j", (option, profiles, expected) => {
  expect(shouldExecuteJest(option, profiles)).toBe(expected);
});

test.each([
  [true, true, true],
  [true, false, false],
  [false, true, false],
])("applies workspace Jest policy", (option, hasCode, expected) => {
  expect(shouldExecuteJest(option, ["general", "workspace"], hasCode)).toBe(expected);
});
