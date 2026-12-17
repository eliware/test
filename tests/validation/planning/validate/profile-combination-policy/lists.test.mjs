import { expect, test } from "@jest/globals";
import validateLists from "../../../../../src/validation/planning/validate/profile-combination-policy/lists.mjs";

test("checks profile references and conflicting requirements", () => {
  const errors = [];
  validateLists(
    "general",
    { requires: ["application"], requiresAny: [], prohibits: ["application"] },
    ["general", "application"],
    errors,
  );
  expect(errors).toEqual(["Profile policy general both requires and prohibits application."]);
});
