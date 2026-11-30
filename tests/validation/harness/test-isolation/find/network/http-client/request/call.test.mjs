import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import readHttpRequestCall from "../../../../../../../../src/validation/harness/test-isolation/find/network/http-client/request/call.mjs";

test("classifies member requests and resolves imported module bindings", () => {
  const ast = parse(
    'import { request } from "node:https"; import * as http from "node:http"; http.transport.get("url"); request("url");',
    { sourceType: "module" },
  );
  const calls = [];
  const visit = (node) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "CallExpression") calls.push(node);
    for (const value of Object.values(node))
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === "object") visit(value);
  };
  visit(ast);
  const bindings = new Map([
    ["http", "node:http"],
    ["request", "node:https"],
  ]);
  expect(readHttpRequestCall(calls[0], bindings)).toEqual({ moduleName: "node:http" });
  expect(readHttpRequestCall(calls[1], bindings)).toEqual({ moduleName: "node:https" });
});

test("ignores unrelated calls and returns an undefined module for unbound requests", () => {
  const ast = parse('client.send("url"); client.get("url");');
  const [post, get] = ast.program.body.map(({ expression }) => expression);
  expect(readHttpRequestCall(post, new Map())).toBeNull();
  expect(readHttpRequestCall(get, new Map())).toEqual({ moduleName: undefined });
});

test("classifies every supported HTTP method", () => {
  const ast = parse(
    'import * as http from "node:http"; http.post("url"); http.put("url"); http.delete("url");',
    { sourceType: "module" },
  );
  const bindings = new Map([["http", "node:http"]]);
  expect(
    ast.program.body.slice(1).map(({ expression }) => readHttpRequestCall(expression, bindings)),
  ).toEqual([
    { moduleName: "node:http" },
    { moduleName: "node:http" },
    { moduleName: "node:http" },
  ]);
});
