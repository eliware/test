import { expect, jest, test } from "@jest/globals";
const findRegisteredJestTest = jest.fn(() => true);
jest.unstable_mockModule(
  "../../../../../src/checks/general/E-0.1.0.1.17/find/registered-jest-test.mjs",
  () => ({ default: findRegisteredJestTest }),
);
const hasRegisteredJestTest = (
  await import("../../../../../src/checks/general/E-0.1.0.1.17/has/registered-jest-test.mjs")
).default;

test("delegates test registration checks to the registered-test finder", () => {
  const program = { type: "Program", body: [] };
  const bindings = { names: { callbacks: new Set(["test"]) } };
  expect(hasRegisteredJestTest(program, bindings)).toBe(true);
  expect(findRegisteredJestTest).toHaveBeenCalledWith(program, bindings);
});
