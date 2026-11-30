import { expect, test } from "@jest/globals";
import countWords from "../../../../../src/checks/general/E-0.1.0.1.11/word-tools/count-words.mjs";

test("counts hyphenated terms as one word", () => {
  expect(countWords("Use a case-by-case review.")).toBe(4);
  expect(countWords(null)).toBe(1);
});
