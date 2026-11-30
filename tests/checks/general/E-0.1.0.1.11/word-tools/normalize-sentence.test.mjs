import { expect, test } from "@jest/globals";
import normalizeSentence from "../../../../../src/checks/general/E-0.1.0.1.11/word-tools/normalize-sentence.mjs";

test("normalizes word case and punctuation", () => {
  expect(normalizeSentence("Keep THIS sentence.")).toBe("keep this sentence");
});
