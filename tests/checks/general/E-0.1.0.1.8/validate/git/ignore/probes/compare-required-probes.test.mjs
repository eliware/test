import { expect, test } from "@jest/globals";
import requiredIgnoreCases from "../../../../../../../../src/checks/general/E-0.1.0.1.8/validate/ignore-patterns/required-cases.mjs";
import compareRequiredIgnoreProbes from "../../../../../../../../src/checks/general/E-0.1.0.1.8/validate/git/ignore/probes/compare-required-probes.mjs";

test("reports required paths that do not match their ignore policy", () => {
  const errors = compareRequiredIgnoreProbes(new Set(["package.json"]));
  expect(errors).toHaveLength(
    requiredIgnoreCases.filter(([path, shouldIgnore]) => shouldIgnore || path === "package.json")
      .length,
  );
  expect(errors.some((error) => error.includes("must be ignored."))).toBe(true);
  expect(errors.some((error) => error.includes("must not be ignored."))).toBe(true);
});
