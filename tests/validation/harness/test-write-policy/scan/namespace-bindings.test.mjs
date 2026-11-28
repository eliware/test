import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import collectNamespaceBindings from "../../../../../src/validation/harness/test-write-policy/scan/namespace-bindings.mjs";

function parseSource(source) {
  return parse(source, {
    sourceType: "unambiguous",
    plugins: ["jsx", "typescript"],
  });
}

test("collects imported namespaces, defaults, and chained aliases", () => {
  const ast = parseSource(
    'import * as fs from "node:fs"; import path from "path"; const io = fs; const fileSystem = io;',
  );
  expect([...collectNamespaceBindings(ast)]).toEqual(["fs", "path", "io", "fileSystem"]);
});

test("collects dynamic module bindings and ignores mocked modules", () => {
  const ast = parseSource(
    'const fs = await import("node:fs"); const os = require("node:os"); jest.mock("node:fs"); const mocked = await import("node:fs");',
  );
  expect([...collectNamespaceBindings(ast)]).toEqual(["fs", "os"]);
});
