import { expect, test } from "@jest/globals";
import validateCommandList from "../../../../../src/checks/general/E-0.1.0.1.6/validate-knit-configuration/command-lists.mjs";
test("accepts supported commands in any order", () => {
  expect(validateCommandList(["git pull"])).toEqual([]);
  expect(
    validateCommandList(["npm test", "npm run check", "npm ci", "git pull"], 0, {
      scripts: { check: "tool" },
    }),
  ).toEqual([]);
});
test("rejects invalid command lists", () => {
  expect(validateCommandList(true)).toEqual([
    ".knit/deploy.yaml commands field 1 must be an array of strings.",
  ]);
  expect(validateCommandList([1])).toHaveLength(1);
  expect(validateCommandList([])).toEqual([
    ".knit/deploy.yaml commands field 1 must contain at least one command.",
  ]);
});
