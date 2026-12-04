import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import isRegisteredJestSuiteCall from "../../../../../../src/checks/application/E-0.1.4.1.2/is/registered-jest-call/is-registered-jest-suite-call.mjs";

function call(source) {
  return parse(source, { sourceType: "module" }).program.body[0].expression;
}

test("accepts active Jest suite calls with function and known callback names", () => {
  expect(
    isRegisteredJestSuiteCall(
      call('describe("suite", () => {});'),
      new Set(["describe"]),
      new Set(),
      new Set(),
    ),
  ).toBe(true);
  expect(
    isRegisteredJestSuiteCall(
      call('describe("named", verify);'),
      new Set(["describe"]),
      new Set(),
      new Set(["verify"]),
    ),
  ).toBe(true);
});

test("rejects blocked suites and calls without a registered callback", () => {
  expect(
    isRegisteredJestSuiteCall(
      call('describe("blocked", () => {});'),
      new Set(["describe"]),
      new Set(["describe"]),
      new Set(),
    ),
  ).toBe(false);
  expect(
    isRegisteredJestSuiteCall(
      call('describe("suite", missing);'),
      new Set(["describe"]),
      new Set(),
      new Set(),
    ),
  ).toBe(false);
});

test("accepts computed only modifiers", () => {
  expect(
    isRegisteredJestSuiteCall(
      call('describe["only"]("suite", () => {});'),
      new Set(["describe"]),
      new Set(),
      new Set(),
    ),
  ).toBe(true);
});
