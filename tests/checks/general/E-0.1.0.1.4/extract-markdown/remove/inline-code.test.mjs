import { expect, test } from "@jest/globals";
import removeMarkdownInlineCode from "../../../../../../src/checks/general/E-0.1.0.1.4/extract-markdown/remove/inline-code.mjs";

test("removes inline code or preserves its text when requested", () => {
  expect(removeMarkdownInlineCode("Use `npm test` now.")).toBe("Use  now.");
  expect(removeMarkdownInlineCode("Use `npm test` now.", true)).toBe("Use npm test now.");
});
