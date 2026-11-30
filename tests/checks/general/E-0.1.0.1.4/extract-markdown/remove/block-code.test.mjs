import { expect, test } from "@jest/globals";
import removeMarkdownBlockCode from "../../../../../../src/checks/general/E-0.1.0.1.4/extract-markdown/remove/block-code.mjs";

test("removes fenced, quoted, and indented code while preserving list continuations", () => {
  expect(
    removeMarkdownBlockCode(
      "Text\n> ```js\n> hidden\n> ```\n    hidden\n- item\n  - nested\nVisible",
    ),
  ).toContain("Visible");
  expect(removeMarkdownBlockCode("- item\n    continuation\n    - nested item")).toContain(
    "    - nested item",
  );
});
