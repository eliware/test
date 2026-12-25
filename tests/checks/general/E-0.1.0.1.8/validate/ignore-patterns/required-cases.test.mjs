import { expect, test } from "@jest/globals";
import requiredIgnoreCases from "../../../../../../src/checks/general/E-0.1.0.1.8/validate/ignore-patterns/required-cases.mjs";

test("includes environment exceptions and nested protected directories", () => {
  expect(requiredIgnoreCases).toContainEqual([".env", true]);
  expect(requiredIgnoreCases).toContainEqual([".env.example", false]);
  expect(requiredIgnoreCases).toContainEqual(["nested/.env.local", true]);
  expect(requiredIgnoreCases.some(([path]) => path.includes("level/five"))).toBe(false);
  expect(requiredIgnoreCases.length).toBeGreaterThan(30);
});
