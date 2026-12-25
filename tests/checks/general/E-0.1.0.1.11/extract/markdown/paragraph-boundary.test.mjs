import { expect, test } from "@jest/globals";
import isMarkdownParagraphBoundary from "../../../../../../src/checks/general/E-0.1.0.1.11/extract/markdown/paragraph-boundary.mjs";

test.each(["# Heading", "- Item", "2. Item", "| Cell | Value |"])(
  "recognizes a Markdown boundary in %s",
  (line) => {
    expect(isMarkdownParagraphBoundary(line)).toBe(true);
  },
);

test("keeps ordinary prose inside its paragraph", () => {
  expect(isMarkdownParagraphBoundary("A wrapped sentence.")).toBe(false);
});
