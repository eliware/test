import { expect, test } from "@jest/globals";
import tokenizeWords from "../../../../../src/checks/general/E-0.1.0.1.11/word-tools/tokenize.mjs";

test("returns words and source offsets for hyphenated terms", () => {
  expect(tokenizeWords("Use a case-by-case review.")).toEqual([
    { word: "Use", index: 0 },
    { word: "a", index: 4 },
    { word: "case-by-case", index: 6 },
    { word: "review", index: 19 },
  ]);
  expect(tokenizeWords(null)).toEqual([{ word: "null", index: 0 }]);
});
