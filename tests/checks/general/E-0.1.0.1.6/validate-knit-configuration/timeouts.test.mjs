import { expect, test } from "@jest/globals";
import validateDeploymentTimeouts from "../../../../../src/checks/general/E-0.1.0.1.6/validate-knit-configuration/timeouts.mjs";
test("checks push and tag deployment timeout fields", () => {
  expect(
    validateDeploymentTimeouts({
      on: {
        push: {
          deployments: [{ target: "dev", cwd: "/app", commands: [], timeoutMs: 300000 }, {}],
        },
        tags: {
          "v*": { deployments: [{ target: "windows", cwd: "/app", commands: [], timeoutMs: 0 }] },
        },
      },
    }),
  ).toEqual([
    ".knit/deploy.yaml deployment 2 must define a target, absolute cwd, and commands.",
    ".knit/deploy.yaml tag v* deployment 1 timeoutMs must be an integer from 1 to 300000.",
  ]);
});
test("reports invalid deployment collections", () => {
  expect(
    validateDeploymentTimeouts({
      on: { push: { deployments: null }, tags: { "v*": { deployments: null } } },
    }),
  ).toEqual([
    ".knit/deploy.yaml push deployments must be an array.",
    ".knit/deploy.yaml tag v* deployments must be an array.",
  ]);
});
test("rejects malformed tag workflows", () => {
  for (const tags of [null, [], {}, "v"])
    expect(validateDeploymentTimeouts({ on: { tags } })).toEqual([
      ".knit/deploy.yaml tags must be a nonempty mapping.",
    ]);
  expect(validateDeploymentTimeouts({ on: { tags: { bad: null } } })).toEqual([
    ".knit/deploy.yaml tag bad must use v or v*.",
    ".knit/deploy.yaml tag bad deployments must be an array.",
  ]);
});
test("rejects incomplete deployment targets", () => {
  expect(
    validateDeploymentTimeouts({
      on: {
        push: {
          deployments: [
            null,
            { target: "", cwd: "/app", commands: [] },
            { target: "dev", cwd: "relative", commands: [] },
            { target: "dev", cwd: "/app" },
          ],
        },
      },
    }),
  ).toEqual(
    [1, 2, 3, 4].map(
      (index) =>
        `.knit/deploy.yaml deployment ${index} must define a target, absolute cwd, and commands.`,
    ),
  );
});
