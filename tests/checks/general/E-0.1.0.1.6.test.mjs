import { expect, test } from "@jest/globals";
import {
  allowedDeploymentTargets,
  retiredDeploymentTargets,
} from "../../../test-fixtures/conventions/issue-266.mjs";
import { ruleId } from "../../../src/checks/general/E-0.1.0.1.6.mjs";
import run from "../../../src/checks/general/E-0.1.0.1.6.mjs";
const inventory = {
  files: async () => [".knit/deploy.yaml", ".knit/secondary.mjs"],
  readText: async () =>
    "version: 1\non:\n  push:\n    deployments:\n      - target: nas\n        cwd: /app\n        timeoutMs: 300000\n        commands:\n          - git pull\n          - npm ci\n          - npm test\n",
};
const deployment = (commands) =>
  `version: 1\non:\n  push:\n    deployments:\n      - target: nas\n        cwd: /app\n        timeoutMs: 300000\n        commands: ${commands}\n`;
test("accepts the required Knit command prefix", async () => {
  await expect(
    run({
      repositoryInventory: inventory,
    }),
  ).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});
test("rejects retired targets in push and tag deployment lists", async () => {
  const result = await run({
    repositoryInventory: {
      files: async () => [".knit/deploy.yaml"],
      readText: async () => retiredDeploymentTargets,
    },
  });
  expect(result).toMatchObject({
    ruleId,
    status: "fail",
    message:
      '.knit/deploy.yaml push deployment 2 uses retired target "dev".\n' +
      '.knit/deploy.yaml tag v* deployment 1 uses retired target "dev".',
  });
});
test("accepts valid targets and paths that contain dev", async () => {
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".knit/deploy.yaml"],
        readText: async () => allowedDeploymentTargets,
      },
    }),
  ).resolves.toEqual({ ruleId, status: "pass", message: "" });
});
test("reports invalid Knit files and command lists", async () => {
  const result = await run({
    repositoryInventory: {
      files: async () => [".knit/deploy.yaml", ".knit/extra.yml"],
      readText: async () =>
        `${deployment("[npm test, npm ci, npm test, npm publish]")}extra:\n  commands: nope\n`,
    },
  });
  expect(result.status).toBe("fail");
  expect(result.message).toContain("only YAML file");
  expect(result.message).toContain("must be an array of strings");
  expect(result.message).toContain("must not publish");
});
test("rejects missing inventory, missing files, and invalid YAML", async () => {
  await expect(run()).resolves.toMatchObject({
    status: "fail",
  });
  await expect(
    run({
      repositoryInventory: {
        files: async () => [],
        readText: async () => "",
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("only YAML file"),
  });
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".knit/deploy.yaml"],
        readText: async () => "a: [",
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("could not be parsed"),
  });
});
test("rejects multiple YAML documents and accepts declared package commands", async () => {
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".knit/deploy.yaml"],
        readText: async () => "commands: []\n---\ncommands: [codescope run]",
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("exactly one document"),
  });
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".knit/deploy.yaml"],
        readText: async () => deployment("[git pull, npm ci, npm test, npm run validate]"),
      },
      packageJson: {
        scripts: {
          validate: "codescope run",
        },
      },
    }),
  ).resolves.toMatchObject({
    status: "pass",
  });
});
test("rejects missing commands, non-string items, and publishing commands", async () => {
  const validate = (source) =>
    run({
      repositoryInventory: {
        files: async () => [".knit/deploy.yaml"],
        readText: async () => source,
      },
    });
  await expect(
    validate(
      "version: 1\non:\n  push:\n    deployments:\n      - target: nas\n        cwd: /app\n        timeoutMs: 300000",
    ),
  ).resolves.toMatchObject({
    message: expect.stringContaining("must define a target, absolute cwd, and commands"),
  });
  await expect(validate(deployment("[1, npm ci, npm test]"))).resolves.toMatchObject({
    message: expect.stringContaining("array of strings"),
  });
  await expect(
    validate(deployment("[git pull, npm ci, npm test, docker push ghcr.io/team/image]")),
  ).resolves.toMatchObject({
    message: expect.stringContaining("must not publish npm packages or GHCR images"),
  });
  await expect(
    validate(deployment("[git pull, npm ci, npm test, node scripts/validate.mjs]")),
  ).resolves.toMatchObject({
    message: expect.stringContaining("must call a declared package script with npm run <name>"),
  });
  await expect(
    validate(deployment("[git pull, npm ci, npm test, npm run validate]")),
  ).resolves.toMatchObject({
    message: expect.stringContaining("must name a script declared"),
  });
});
test("reports inventory read failures", async () => {
  await expect(
    run({
      repositoryInventory: {
        files: async () => {
          throw new Error("denied");
        },
        readText: async () => "",
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("could not be inspected: denied"),
  });
});
