import { expect, test } from "@jest/globals";
import getAlternativesGuidance from "../../../../../src/checks/general/E-0.1.0.1.11/validate/alternatives-guidance.mjs";

test("adds guidance only when a finding lists alternatives", () => {
  expect(getAlternativesGuidance(["guide.md uses a term. Suggested alternatives: CLEAR."])).toBe(
    "The alternatives are examples. They are not requirements. Rewrite the text with grammatical wording that omits the listed term.",
  );
  expect(getAlternativesGuidance(["guide.md has a sentence issue."])).toBeNull();
  expect(getAlternativesGuidance([])).toBeNull();
});
