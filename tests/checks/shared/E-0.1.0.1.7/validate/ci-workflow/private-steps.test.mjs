import { expect, test } from "@jest/globals";
import validatePrivateSteps from "../../../../../../src/checks/shared/E-0.1.0.1.7/validate/ci-workflow/private-steps.mjs";

const steps = [
  { uses: "actions/checkout@v7", with: { "fetch-depth": 0 } },
  { run: "npm ci" },
  { run: "npm test" },
];
test("accepts private CI with approved reporting and script steps", () => {
  expect(validatePrivateSteps(steps)).toEqual([]);
  expect(
    validatePrivateSteps(
      [steps[0], { run: "echo ready" }, ...steps.slice(1), { run: "npm run report" }],
      { scripts: { report: "node report.mjs" } },
    ),
  ).toEqual([]);
});
test("rejects missing, conditional, and unsafe private steps", () => {
  expect(
    validatePrivateSteps([steps[0], { uses: "actions/setup-node@v7" }, ...steps.slice(1)]).length,
  ).toBeGreaterThan(0);
  expect(
    validatePrivateSteps([steps[0], { run: "npm -g install npm@latest" }, ...steps.slice(1)])
      .length,
  ).toBeGreaterThan(0);
  expect(validatePrivateSteps(steps.slice(1)).length).toBeGreaterThan(0);
  expect(
    validatePrivateSteps(steps.with(2, { run: "npm test", if: false })).length,
  ).toBeGreaterThan(0);
  expect(
    validatePrivateSteps([steps[0], { run: "curl example.com" }, ...steps.slice(1)]).length,
  ).toBeGreaterThan(0);
  expect(
    validatePrivateSteps([steps[0], { run: "npm --version" }, ...steps.slice(1)]).length,
  ).toBeGreaterThan(0);
  expect(validatePrivateSteps([...steps, { run: "npm test" }]).length).toBeGreaterThan(0);
});
