import { expect, test } from "@jest/globals";
import subject from "../../../../../../src/validation/shared/conventions/validate/canonical-order-document/types.mjs";

test.each([
  ["text", "text", true],
  ["", "text", false],
  [["a"], "text-list", true],
  [[], "nonempty-text-list", false],
  [{ a: ["x"] }, "text-list-map", true],
  [{ a: "x" }, "text-map", true],
  [{ a: 1 }, "number-map", true],
  [{ a: {} }, "object-map", true],
  [null, "unknown", false],
])("checks order value types", (value, type, expected) => {
  expect(subject(value, type)).toBe(expected);
});
