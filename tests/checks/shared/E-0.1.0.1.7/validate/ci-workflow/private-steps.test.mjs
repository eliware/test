import { expect, test } from "@jest/globals";
import validatePrivateSteps from "../../../../../../src/checks/shared/E-0.1.0.1.7/validate/ci-workflow/private-steps.mjs";

test("requires the private runtime guard and validation", async () => {
  const steps = [
    { uses: "actions/checkout@v7", with: { "fetch-depth": 0 } },
    { run: "node -e \"if (Number(process.versions.node.split('.')[0]) !== 26) process.exit(1)\"" },
    { run: "npm --version" },
    { run: "npm ci" },
    { run: "npm test" },
  ];
  expect(validatePrivateSteps(steps)).toEqual([]);
  expect(validatePrivateSteps(steps.slice(1))).toHaveLength(1);
  expect(
    validatePrivateSteps([{ with: steps[0].with, uses: steps[0].uses }, ...steps.slice(1)]),
  ).toEqual([]);
  expect(validatePrivateSteps(steps.toSpliced(1, 1))).toHaveLength(1);
  expect(validatePrivateSteps(steps.toSpliced(2, 0, { run: "echo extra" }))).toHaveLength(1);
  expect(validatePrivateSteps(steps.with(4, { run: "npm test", if: false }))).toHaveLength(1);
});
