import { expect, test } from "@jest/globals";
import formatLanguageGuidance from "../../../../../src/checks/general/E-0.1.0.1.11/validate/format-guidance.mjs";

test("adds examples guidance when findings list alternatives", () => {
  expect(formatLanguageGuidance(["README.md uses a term. Suggested alternatives: CLEAR."])).toBe(
    "README.md uses a term. Suggested alternatives: CLEAR.\n" +
      "The alternatives are examples. They are not requirements. Rewrite the text with grammatical wording that omits the listed term.",
  );
});

test("joins findings without alternatives and returns empty text for no findings", () => {
  expect(formatLanguageGuidance(["README.md has a sentence issue."])).toBe(
    "README.md has a sentence issue.",
  );
  expect(formatLanguageGuidance([])).toBe("");
});
