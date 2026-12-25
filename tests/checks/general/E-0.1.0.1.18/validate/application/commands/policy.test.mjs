import { expect, test } from "@jest/globals";
import validate from "../../../../../../../src/checks/general/E-0.1.0.1.18/validate/application/commands/policy.mjs";

test("checks package scripts for separate test tools", () => {
  expect(validate({ scripts: { test: "vitest run" } })).toEqual([
    "package.json script test must not invoke a separate test or coverage tool.",
  ]);
  expect(validate({ scripts: { test: "node --test" } })).toEqual([
    "package.json script test must not invoke a separate test or coverage tool.",
  ]);
  expect(validate()).toEqual([]);
  for (const command of [
    "jest",
    "npx --yes jest",
    "pnpm exec vitest",
    "node --experimental-test-coverage --test",
  ])
    expect(validate({ scripts: { test: command } })).toHaveLength(1);
  expect(validate({ scripts: { start: "node app.mjs", invalid: 12 } })).toEqual([]);
});
