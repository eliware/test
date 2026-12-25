import { expect, test } from "@jest/globals";
import isTestCommand from "../../../../../src/checks/general/E-0.1.0.1.18/command-patterns/dispatch.mjs";
import { testToolRunners } from "../../../../../src/checks/general/E-0.1.0.1.18/command-patterns/recognize/package-script.mjs";

test("recognizes direct commands and supported shell wrappers", () => {
  expect(isTestCommand("jest --runInBand", testToolRunners)).toBe(true);
  expect(isTestCommand('sh -c "vitest run"', testToolRunners)).toBe(true);
  expect(isTestCommand("echo ready", testToolRunners)).toBe(false);
});
