import { expect, test } from "@jest/globals";
import subject from "../../../../../../src/validation/shared/conventions/validate/canonical-order-document/is-object.mjs";

test.each([
  [{}, true],
  [[], false],
  [null, false],
  ["text", false],
])("checks object shape", (value, expected) => {
  expect(subject(value)).toBe(expected);
});
