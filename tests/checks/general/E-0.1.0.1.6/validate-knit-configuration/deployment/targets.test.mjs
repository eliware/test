import { expect, test } from "@jest/globals";
import validateDeploymentTargets from "../../../../../../src/checks/general/E-0.1.0.1.6/validate-knit-configuration/deployment/targets.mjs";

test("reports retired targets in push and tag deployments", () => {
  expect(
    validateDeploymentTargets({
      on: {
        push: {
          deployments: [{ target: "nas" }, { target: "dev" }],
        },
        tags: {
          "v*": { deployments: [{ target: "dev" }] },
          v: { deployments: [{ target: "development" }] },
        },
      },
    }),
  ).toEqual([
    '.knit/deploy.yaml push deployment 2 uses retired target "dev".',
    '.knit/deploy.yaml tag v* deployment 1 uses retired target "dev".',
  ]);
});

test("accepts missing and invalid deployment collections", () => {
  expect(validateDeploymentTargets({})).toEqual([]);
  expect(validateDeploymentTargets({ on: { push: { deployments: "dev" }, tags: [] } })).toEqual([]);
});

test("accepts exact targets other than dev", () => {
  expect(
    validateDeploymentTargets({
      on: {
        push: {
          deployments: [
            { target: "nas", cwd: "/opt/dev/bin" },
            { target: "development" },
            { target: "devops" },
          ],
        },
        tags: { "v*": { deployments: [] } },
      },
    }),
  ).toEqual([]);
});
