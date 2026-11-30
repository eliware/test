import { expect, test } from "@jest/globals";
import { conventionVersion } from "../../../../../test-fixtures/helpers/project-version.mjs";
import splitSentences from "../../../../../src/checks/general/E-0.1.0.1.11/word-tools/split-sentences.mjs";

test("splits terminal punctuation and keeps decimals and closing quotes", () => {
  expect(splitSentences("One. Two? Three!")).toEqual(["One.", "Two?", "Three!"]);
  expect(splitSentences(`Version ${conventionVersion} works.`)).toEqual([
    `Version ${conventionVersion} works.`,
  ]);
  expect(splitSentences("A word.next")).toEqual(["A word.next"]);
  expect(splitSentences("What?!” Next.")).toEqual(["What?!”", "Next."]);
  expect(splitSentences("A final fragment")).toEqual(["A final fragment"]);
  expect(splitSentences("")).toEqual([]);
});
