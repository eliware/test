import { expect, test } from "@jest/globals";
import readModuleBindings from "../../../../src/validation/harness/module-bindings/reader.mjs";

test("reads static and dynamic import bindings with their module names", () => {
  const ast = {
    type: "Program",
    body: [
      {
        type: "ImportDeclaration",
        source: { value: "node:http" },
        specifiers: [
          { type: "ImportSpecifier", imported: { name: "get" }, local: { name: "fetch" } },
          { type: "ImportDefaultSpecifier", local: { name: "http" } },
          { type: "ImportNamespaceSpecifier", local: { name: "allHttp" } },
        ],
      },
      {
        type: "VariableDeclarator",
        id: {
          type: "ObjectPattern",
          properties: [
            { key: { name: "request" }, value: { name: "send" } },
            {
              key: { name: "other" },
              value: { type: "AssignmentPattern", left: { name: "fallback" } },
            },
          ],
        },
        init: {
          type: "AwaitExpression",
          argument: { type: "ImportExpression", source: { value: "https" } },
        },
      },
      {
        type: "VariableDeclarator",
        id: { type: "Identifier", name: "legacy" },
        init: {
          type: "CallExpression",
          callee: { name: "require" },
          arguments: [{ value: "http" }],
        },
      },
    ],
  };
  expect(readModuleBindings(ast)).toEqual([
    {
      node: ast.body[0],
      name: "node:http",
      expression: ast.body[0].source,
      type: "import",
      bindings: [
        { imported: "get", local: "fetch" },
        { imported: "default", local: "http" },
        { imported: "*", local: "allHttp" },
      ],
    },
    {
      node: ast.body[1],
      name: "https",
      expression: ast.body[1].init.argument,
      type: "dynamic",
      bindings: [
        { imported: "request", local: "send" },
        { imported: "other", local: "fallback" },
      ],
    },
    {
      node: ast.body[2],
      name: "http",
      expression: ast.body[2].init,
      type: "dynamic",
      bindings: [{ imported: "*", local: "legacy" }],
    },
  ]);
});

test("ignores unsupported bindings and empty ASTs", () => {
  expect(
    readModuleBindings({
      type: "Program",
      body: [
        {
          type: "VariableDeclarator",
          init: { type: "CallExpression", callee: { name: "other" }, arguments: [] },
        },
      ],
    }),
  ).toEqual([]);
  expect(readModuleBindings(null)).toEqual([]);
});
