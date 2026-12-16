import { expect, test } from "@jest/globals";
import getOverrideScope from "../../../../../src/checks/general/E-0.1.0.1.1/validate/get-override-scope.mjs";

test("resolves nested override scopes and missing rules", () => {
  const overrides = { foo: { bar: { baz: "2" } } };
  expect(getOverrideScope(overrides, [])).toBe(overrides);
  expect(getOverrideScope(overrides, ["foo", "bar"])).toEqual({ baz: "2" });
  expect(getOverrideScope(overrides, ["missing", "bar"])).toBeUndefined();
});
