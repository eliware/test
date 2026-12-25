import { expect, test } from "@jest/globals";
import updateMarkdownFence from "../../../../../../src/checks/general/E-0.1.0.1.11/extract/markdown/fence-state.mjs";

test("opens and closes matching Markdown fences", () => {
  const open = updateMarkdownFence(null, "```js");
  expect(open).toEqual({ fence: "```", matched: true });
  expect(updateMarkdownFence(open.fence, "```")).toEqual({ fence: null, matched: true });
});

test("keeps a fence open for a short or different closing marker", () => {
  expect(updateMarkdownFence("~~~~", "~~~")).toEqual({ fence: "~~~~", matched: true });
  expect(updateMarkdownFence("~~~~", "````")).toEqual({ fence: "~~~~", matched: true });
});

test("ignores lines without a fence marker", () => {
  expect(updateMarkdownFence(null, "visible prose")).toEqual({ fence: null, matched: false });
});
