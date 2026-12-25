import { expect, test } from "@jest/globals";
import matchTestCommandChain from "../../../../../src/checks/general/E-0.1.0.1.18/command-patterns/match-chain.mjs";
import { testToolRunners } from "../../../../../src/checks/general/E-0.1.0.1.18/command-patterns/recognize/package-script.mjs";

test("recognizes test commands in shell command sequences", () => {
  expect(matchTestCommandChain("echo ready && jest --runInBand", testToolRunners)).toBe(true);
  expect(matchTestCommandChain("echo vitest run", testToolRunners)).toBe(false);
  expect(matchTestCommandChain("echo 'safe | jest'", testToolRunners)).toBe(false);
  expect(matchTestCommandChain("echo 'safe | jest' && jest --runInBand", testToolRunners)).toBe(
    true,
  );
});
