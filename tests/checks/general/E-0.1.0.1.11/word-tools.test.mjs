import { expect, test } from "@jest/globals";
import tokenizeWords from "../../../../src/checks/general/E-0.1.0.1.11/word-tools.mjs";
import normalizeSentence from "../../../../src/checks/general/E-0.1.0.1.11/word-tools/normalize-sentence.mjs";
test("returns normalized words through the word tools entrypoint", () => {
  expect(tokenizeWords("Ready?").map(({ word }) => word)).toEqual(["Ready"]);
});
test("normalizes case and punctuation for exact sentence comparison", () => {
  expect(normalizeSentence("Keep THIS sentence.")).toBe("keep this sentence");
});
