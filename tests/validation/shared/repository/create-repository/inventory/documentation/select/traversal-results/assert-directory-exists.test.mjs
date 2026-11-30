import { expect, test } from "@jest/globals";
import assertDocumentationTraversalDirectoryExists from "../../../../../../../../../src/validation/shared/repository/create-repository/inventory/documentation/select/traversal-results/assert-directory-exists.mjs";

test("accepts an existing requested directory", () => {
  expect(() =>
    assertDocumentationTraversalDirectoryExists(
      [{ path: "docs", type: "directory" }],
      "docs",
      "/repo/docs",
      false,
    ),
  ).not.toThrow();
});

test("accepts an empty repository scope", () => {
  expect(() => assertDocumentationTraversalDirectoryExists([], "", "/repo", false)).not.toThrow();
});

test("rejects a missing or skipped directory", () => {
  expect(() =>
    assertDocumentationTraversalDirectoryExists([], "docs", "/repo/docs", false),
  ).toThrow("ENOENT");
  expect(() =>
    assertDocumentationTraversalDirectoryExists(
      [{ path: "docs/build", type: "directory" }],
      "docs/build",
      "/repo/docs/build",
      false,
    ),
  ).toThrow("ENOENT");
});
