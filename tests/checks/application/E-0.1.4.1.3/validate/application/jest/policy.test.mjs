import { expect, test } from "@jest/globals";
import validateApplicationJestPolicy from "../../../../../../../src/checks/application/E-0.1.4.1.3/validate/application/jest/policy.mjs";
test("combines configuration and test-tool policy failures", async () => {
  const context = {
    packageJson: {
      name: "app",
      jest: {},
      scripts: {
        test: "vitest run",
      },
    },
    repositoryInventory: {
      files: async () => [],
      readText: async () => "",
    },
  };
  await expect(validateApplicationJestPolicy(context)).resolves.toEqual(
    expect.arrayContaining([
      'Jest testEnvironment must be "node".',
      "package.json script test must not invoke a separate test or coverage tool.",
    ]),
  );
});

test("uses empty package metadata when it is omitted", async () => {
  await expect(
    validateApplicationJestPolicy({
      repositoryInventory: {
        files: async () => [],
        readText: async () => "",
      },
    }),
  ).resolves.toContain("package.json must define Jest configuration.");
});
