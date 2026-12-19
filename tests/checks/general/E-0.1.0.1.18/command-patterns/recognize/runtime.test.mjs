import { expect, test } from "@jest/globals";
import isRuntimeTestCommand from "../../../../../../src/checks/general/E-0.1.0.1.18/command-patterns/recognize/runtime.mjs";
test("recognizes Node, Bun, and Deno test commands", () => {
  expect(isRuntimeTestCommand("node.exe --experimental-test-coverage --test")).toBe(true);
  expect(isRuntimeTestCommand("bun test src")).toBe(true);
  expect(isRuntimeTestCommand("deno test --allow-read")).toBe(true);
  expect(isRuntimeTestCommand("node --version")).toBe(false);
});
