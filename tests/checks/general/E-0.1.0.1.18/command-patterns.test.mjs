import { expect, test } from "@jest/globals";
import isTestToolCommand from "../../../../src/checks/general/E-0.1.0.1.18/command-patterns.mjs";

test("excludes Jest itself from harness test tools", () => {
  expect(isTestToolCommand("jest --runInBand")).toBe(true);
  expect(isTestToolCommand("jest --runInBand", true)).toBe(false);
  expect(isTestToolCommand("vitest run", true)).toBe(true);
});
