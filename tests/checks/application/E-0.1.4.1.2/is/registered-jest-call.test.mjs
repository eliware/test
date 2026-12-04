import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import isSkippedJestSuiteCall from "../../../../../src/checks/application/E-0.1.4.1.2/is/registered-jest-call/is/skipped-jest-suite-call.mjs";
import isRegisteredJestTestCall from "../../../../../src/checks/application/E-0.1.4.1.2/is/registered-jest-call.mjs";
function call(source) {
  return parse(source, {
    sourceType: "module",
  }).program.body[0].expression;
}
test("accepts active Jest test calls with functions or known callback names", () => {
  const names = {
    callbacks: new Set(["test"]),
    namespaces: new Set(),
  };
  expect(
    isRegisteredJestTestCall(
      call('test("one", () => {});'),
      names,
      new Set(),
      new Set(),
      new Set(),
    ),
  ).toBe(true);
  expect(
    isRegisteredJestTestCall(
      call('test("two", verify);'),
      names,
      new Set(["verify"]),
      new Set(),
      new Set(),
    ),
  ).toBe(true);
});
test("rejects inactive and blocked test calls", () => {
  const names = {
    callbacks: new Set(["test"]),
    namespaces: new Set(),
  };
  expect(
    isRegisteredJestTestCall(call('test("bad", 42);'), names, new Set(), new Set(), new Set()),
  ).toBe(false);
  expect(
    isRegisteredJestTestCall(
      call('test("blocked callback", verify);'),
      names,
      new Set(["verify"]),
      new Set(),
      new Set(["verify"]),
    ),
  ).toBe(false);
  expect(
    isRegisteredJestTestCall(
      call('test("blocked", () => {});'),
      {
        callbacks: new Set(["test"]),
        namespaces: new Set(),
      },
      new Set(),
      new Set(["test"]),
      new Set(),
    ),
  ).toBe(false);
});
test("identifies skipped suites with computed modifiers", () => {
  expect(
    isSkippedJestSuiteCall(call('describe["skip"]("suite", () => {});'), new Set(["describe"])),
  ).toBe(true);
});
