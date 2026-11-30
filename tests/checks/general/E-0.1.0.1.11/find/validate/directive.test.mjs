import { expect, test } from "@jest/globals";
import validateDirective from "../../../../../../src/checks/general/E-0.1.0.1.11/find/validate/directive.mjs";

test("checks directive length, punctuation, and exact sentence exemptions", () => {
  const long = Array(21).fill("word").join(" ");
  expect(
    validateDirective("guide.md", { line: 3, text: `${long};` }, new Set(), new Set()),
  ).toEqual([
    "guide.md:3 directive has 21 words. Limit: 20.",
    "guide.md:3 directive uses a semicolon.",
  ]);
  expect(
    validateDirective(
      "guide.md",
      { line: 4, text: "# Required words" },
      new Set(),
      new Set(["required words"]),
    ),
  ).toEqual([]);
});
