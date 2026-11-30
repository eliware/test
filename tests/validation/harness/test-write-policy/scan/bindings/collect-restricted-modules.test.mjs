import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import collectRestrictedModules from "../../../../../../src/validation/harness/test-write-policy/scan/bindings/collect-restricted-modules.mjs";

function parseSource(source) {
  return parse(source, { sourceType: "unambiguous" });
}

test("collects static and dynamic restricted module declarations", () => {
  const modules = collectRestrictedModules(
    parseSource('import fs from "node:fs"; const os = await import("node:os");'),
  );
  expect(modules.map(({ name, type }) => ({ name, type }))).toEqual([
    { name: "node:fs", type: "import" },
    { name: "node:os", type: "dynamic" },
  ]);
});

test("excludes dynamic module declarations mocked for load", () => {
  const modules = collectRestrictedModules(
    parseSource('jest.mock("node:fs"); const fs = await import("node:fs");'),
  );
  expect(modules).toEqual([]);
});
