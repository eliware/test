import { expect, test } from "@jest/globals";
import validateApplicationRunnerMetadata from "../../../../../../src/checks/application/E-0.1.4.1.3/validate/application/runner-metadata.mjs";

test("combines runner dependency and package script policy", () => {
  expect(
    validateApplicationRunnerMetadata({
      devDependencies: {
        vitest: "2",
      },
      scripts: {
        test: "vitest run",
      },
    }),
  ).toEqual([
    "Do not declare separate test or coverage tools: vitest.",
    "package.json script test must not invoke a separate test or coverage tool.",
  ]);
});

test("accepts package metadata without runner dependencies or scripts", () => {
  expect(validateApplicationRunnerMetadata({})).toEqual([]);
});
