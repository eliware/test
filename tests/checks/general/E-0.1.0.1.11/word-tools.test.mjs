import { expect, test } from "@jest/globals";
import countWords from "../../../../src/checks/general/E-0.1.0.1.11/word-tools/count-words.mjs";
import normalizeSentence from "../../../../src/checks/general/E-0.1.0.1.11/word-tools/normalize-sentence.mjs";
import tokenizeWords from "../../../../src/checks/general/E-0.1.0.1.11/word-tools.mjs";
test("counts hyphenated terms as one word and returns source offsets", () => {
  expect(countWords("Use a case-by-case review.")).toBe(4);
  expect(tokenizeWords("Use a case-by-case review.")).toEqual([
    {
      word: "Use",
      index: 0,
    },
    {
      word: "a",
      index: 4,
    },
    {
      word: "case-by-case",
      index: 6,
    },
    {
      word: "review",
      index: 19,
    },
  ]);
});
test("normalizes case and punctuation for exact sentence comparison", () => {
  expect(normalizeSentence("Keep THIS sentence.")).toBe("keep this sentence");
});
