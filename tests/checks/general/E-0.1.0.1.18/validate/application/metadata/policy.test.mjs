import { expect, test } from "@jest/globals";
import validate from "../../../../../../../src/checks/general/E-0.1.0.1.18/validate/application/metadata/policy.mjs";

test("checks direct test tools and runner configuration", () => {
  expect(validate({ devDependencies: { vitest: "2" } })).toContain(
    "Do not declare separate test or coverage tools: vitest.",
  );
  expect(validate({ testRunner: "custom" })).toContain(
    "package.json must not configure a separate test runner or coverage engine.",
  );
  expect(validate()).toEqual([]);
  expect(
    validate({
      name: "app",
      devDependencies: { vitest: "2", "@vitest/coverage-v8": "2" },
    }),
  ).toContain("Do not declare separate test or coverage tools: vitest, @vitest/coverage-v8.");
  for (const name of ["@playwright/test", "@vitest/runner", "@tapjs/run"])
    expect(validate({ devDependencies: { [name]: "1" } })).toContain(
      `Do not declare separate test or coverage tools: ${name}.`,
    );
});
