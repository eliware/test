import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import findRegisteredJestTest from "../../../../../src/checks/application/E-0.1.4.1.2/find/registered-jest-test.mjs";

const names = {
  callbacks: new Set(["test", "it"]),
  namespaces: new Set(),
};
const bindings = {
  names,
  callbackNames: new Set(),
  blockedTests: new Set(),
  blockedCallbacks: new Set(),
};
const program = (source) => parse(source, { sourceType: "module" }).program;

test("finds module and active suite registrations only", () => {
  expect(
    findRegisteredJestTest(program('function unused() { test("fake", () => {}); }'), bindings),
  ).toBe(false);
  expect(
    findRegisteredJestTest(
      program('describe("suite", () => { test("real", () => {}); });'),
      bindings,
    ),
  ).toBe(true);
});

test("rejects suite callbacks that shadow Jest names or are missing", () => {
  expect(
    findRegisteredJestTest(program('describe("suite", (test) => test("fake", () => {}));'), {
      ...bindings,
      callbackNames: new Set(["test"]),
    }),
  ).toBe(false);
  expect(
    findRegisteredJestTest(
      program('describe("suite", (jestApi) => jestApi.test("fake", () => {}));'),
      {
        ...bindings,
        names: { callbacks: new Set(), namespaces: new Set(["jestApi"]) },
      },
    ),
  ).toBe(false);
  expect(findRegisteredJestTest(program('describe("suite", missing);'), bindings)).toBe(false);
});

test("accepts a suite callback with an unrelated parameter", () => {
  expect(
    findRegisteredJestTest(
      program('describe("suite", (unused) => test("real", () => {}));'),
      bindings,
    ),
  ).toBe(true);
});

test("does not inspect skipped suite callbacks", () => {
  expect(
    findRegisteredJestTest(
      program('describe.skip("suite", () => { test("skipped", () => {}); });'),
      bindings,
    ),
  ).toBe(false);
});
