import { expect, test } from "@jest/globals";
import isSelectedDocumentationTraversalFile from "../../../../../../../../src/validation/shared/repository/create-repository/inventory/documentation/track-traversal-files/is-selected-file.mjs";

test("matches the filename against the supplied predicate", () => {
  expect(
    isSelectedDocumentationTraversalFile("docs/guide.md", "docs/", (name) => name.endsWith(".md")),
  ).toBe(true);
  expect(
    isSelectedDocumentationTraversalFile("docs/notes.txt", "docs/", (name) => name.endsWith(".md")),
  ).toBe(false);
});

test("rejects paths outside the traversal prefix", () => {
  expect(isSelectedDocumentationTraversalFile("other/guide.md", "docs/", () => true)).toBe(false);
});
