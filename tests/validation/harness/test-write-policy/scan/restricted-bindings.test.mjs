import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import collectRestrictedBindings from "../../../../../src/validation/harness/test-write-policy/scan/restricted-bindings.mjs";

function parseSource(source) {
  return parse(source, {
    sourceType: "unambiguous",
    plugins: ["jsx", "typescript"],
  });
}

test("collects restricted static imports and dynamic destructuring", () => {
  const ast = parseSource(
    'import { writeFile as save } from "node:fs/promises"; const { mkdtemp } = require("node:fs/promises");',
  );
  expect(collectRestrictedBindings(ast).map(({ name, type }) => ({ name, type }))).toEqual([
    { name: "writeFile", type: "import" },
    { name: "mkdtemp", type: "binding" },
  ]);
});

test("does not collect dynamic bindings for mocked modules", () => {
  const ast = parseSource('jest.mock("node:fs"); const { writeFile } = await import("node:fs");');
  expect(collectRestrictedBindings(ast)).toEqual([]);
});
test("supports computed property keys and ignores read-only bindings", () => {
  const ast = parseSource('const { ["tmpdir"]: getTemp, readFile } = await import("node:os");');
  expect(collectRestrictedBindings(ast).map(({ name }) => name)).toEqual(["tmpdir"]);
});
