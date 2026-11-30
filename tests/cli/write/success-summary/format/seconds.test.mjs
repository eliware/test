import { expect, test } from "@jest/globals";
import formatSeconds from "../../../../../src/cli/write/success-summary/format/seconds.mjs";

test("formats milliseconds as non-negative seconds with three decimals", () => {
  expect(formatSeconds(1250)).toBe("1.250");
  expect(formatSeconds(-1)).toBe("0.000");
});
