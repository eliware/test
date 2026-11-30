import { expect, test } from "@jest/globals";
import removeMarkdownHtmlComments from "../../../../../../src/checks/general/E-0.1.0.1.4/extract-markdown/remove/html-comments.mjs";

test("removes HTML comment text and preserves line breaks", () => {
  expect(removeMarkdownHtmlComments("Before<!-- hidden\ncomment -->After")).toBe("Before\nAfter");
});
