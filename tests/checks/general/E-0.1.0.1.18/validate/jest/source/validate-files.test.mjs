import { expect, test } from "@jest/globals";
import validateJestPolicyFiles from "../../../../../../../src/checks/general/E-0.1.0.1.18/validate/jest/source/validate-files.mjs";
test("applies policy checks to each collected file", () => {
  const errors = [];
  expect(
    validateJestPolicyFiles(
      [{ path: "src/run.mjs", content: 'import "vitest";' }],
      errors,
      {},
      false,
    ),
  ).toEqual(["src/run.mjs must not import or invoke a test runner or coverage tool."]);
});
