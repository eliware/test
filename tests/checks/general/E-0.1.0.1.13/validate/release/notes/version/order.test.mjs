import { expect, test } from "@jest/globals";
import isValidReleaseDate from "../../../../../../../../src/checks/general/E-0.1.0.1.13/validate/release/notes/version/order.mjs";
test("validates calendar dates", () => {
  expect(isValidReleaseDate("2024-02-29")).toBe(true);
  expect(isValidReleaseDate("2026-02-30")).toBe(false);
  expect(isValidReleaseDate("not-a-date")).toBe(false);
});
