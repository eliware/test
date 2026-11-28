import { expect, test } from "@jest/globals";
import isIgnoredRepositoryPath from "../../../../../../../src/validation/shared/repository/repository-inventory/path-filters/is/ignored-repository-path.mjs";

test("excludes descendants of Git-ignored directories", () => {
  expect(
    isIgnoredRepositoryPath(
      "nested/ignored/generated/file.test.mjs",
      new Set(["nested/ignored/generated"]),
    ),
  ).toBe(true);
  expect(isIgnoredRepositoryPath("nested/kept/file.test.mjs", new Set(["nested/ignored"]))).toBe(
    false,
  );
});
test("recognizes built-in ignored paths and exact Git-ignored paths", () => {
  expect(isIgnoredRepositoryPath("artifacts/report.json")).toBe(true);
  expect(isIgnoredRepositoryPath("nested/ignored/", new Set(["nested/ignored"]))).toBe(true);
  expect(isIgnoredRepositoryPath("docs/guide.md")).toBe(false);
});
