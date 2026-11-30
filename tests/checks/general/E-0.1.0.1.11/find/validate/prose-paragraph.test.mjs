import { expect, test } from "@jest/globals";
import validateProseParagraph from "../../../../../../src/checks/general/E-0.1.0.1.11/find/validate/prose-paragraph.mjs";

test("checks paragraph and sentence limits with exact sentence exemptions", () => {
  const long = Array(26).fill("word").join(" ");
  const errors = validateProseParagraph(
    "guide.md",
    { line: 8, text: `${long};` },
    new Set(),
    new Set(),
  );
  expect(errors).toContain("guide.md:8 sentence 1 has 26 words. Limit: 25.");
  expect(errors).toContain("guide.md:8 sentence 1 uses a semicolon.");
  expect(
    validateProseParagraph(
      "guide.md",
      { line: 9, text: "One. Two. Three. Four. Five. Six. Seven." },
      new Set(),
      new Set(),
    ),
  ).toContain("guide.md:9 paragraph has 7 sentences. Limit: 6.");
});
