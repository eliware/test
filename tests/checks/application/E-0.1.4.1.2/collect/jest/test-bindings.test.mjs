import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import collectJestTestNames from "../../../../../../src/checks/application/E-0.1.4.1.2/collect/jest/test-bindings.mjs";

test("composes imported, global, namespace, and chained test bindings", () => {
  const program = parse(
    'import * as jestApi from "@jest/globals"; const first = test; const second = first; const third = jestApi.test;',
    { sourceType: "module" },
  ).program;
  const names = collectJestTestNames(program);
  expect(names.callbacks).toEqual(new Set(["test", "it", "first", "second", "third"]));
  expect(names.namespaces).toEqual(new Set(["jestApi"]));
  expect(names.describes).toEqual(new Set(["describe", "context"]));
});

test("removes callback aliases when their imported Jest namespace changes", () => {
  const program = parse(
    'let api = await import("@jest/globals"); const { test: run } = api; api = {}; run("fake", () => {});',
    { sourceType: "module" },
  ).program;
  expect(collectJestTestNames(program).callbacks).not.toContain("run");
});
