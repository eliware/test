import { beforeAll as setupEnvironment, afterAll as restoreEnvironment } from "@jest/globals";
import { expect, test } from "@jest/globals";
import { ruleId } from "../../../src/checks/shared/E-0.1.0.1.7.mjs";
import runBase from "../../../src/checks/shared/E-0.1.0.1.7.mjs";
test("rejects an absent validation context", async () => {
  await expect(runBase()).resolves.toMatchObject({ status: "fail" });
});
const run = (context) => runBase({ packageJson: { eliware: { apply: ["general"] } }, ...context });
import { validCiWorkflow as validWorkflow } from "../../../test-fixtures/shared-ci-workflows.mjs";
const inventory = {
  files: async () => [".github/workflows/ci.yaml", ".github/workflows/npm.yaml"],
  readText: async () => validWorkflow,
};
test("accepts the validation workflow and canonical npm workflow path", async () => {
  await expect(
    run({
      repositoryInventory: inventory,
      packageJson: {
        eliware: {
          apply: ["general", "npm-published"],
        },
      },
    }),
  ).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});
test("limits general CI validation to ci.yaml when a publisher workflow is present", async () => {
  const readPaths = [];
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml", ".github/workflows/npm.yaml"],
        readText: async (path) => {
          readPaths.push(path);
          return validWorkflow;
        },
      },
      packageJson: {
        eliware: {
          apply: ["general", "npm-published"],
        },
      },
    }),
  ).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
  expect(readPaths).toEqual([".github/workflows/ci.yaml"]);
});
test("allows the canonical GHCR workflow path when the profile applies", async () => {
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml", ".github/workflows/ghcr.yaml"],
        readText: async () => validWorkflow,
      },
      packageJson: {
        eliware: {
          apply: ["general", "ghcr-published"],
        },
      },
    }),
  ).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});
test("reports invalid workflow settings and steps", async () => {
  const badWorkflow = validWorkflow
    .replace("pull_request:\n    branches: [main]", "pull_request: {}")
    .replace("cancel-in-progress: true", "cancel-in-progress: false")
    .replace("contents: read", "contents: write")
    .replace("ubuntu-latest", "windows-latest")
    .replace("actions/checkout@v7", "actions/checkout@v6")
    .replace("node-version: 26", "node-version: 20")
    .replace("npm ci", "npm ci && npm test");
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml"],
        readText: async () => badWorkflow,
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("must enable pull_request"),
  });
});
test("rejects missing inventory, malformed YAML, and multiple documents", async () => {
  await expect(run()).resolves.toMatchObject({
    status: "fail",
  });
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml"],
        readText: async () => "x: [",
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("could not be parsed"),
  });
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml"],
        readText: async () => "a: 1\n---\nb: 2",
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("exactly one document"),
  });
});
test("rejects unapproved steps, step overrides, and absent validation jobs", async () => {
  const badWorkflow = validWorkflow.replace(
    "      - run: npm ci",
    "      - run: curl https://example.invalid\n      - run: npm ci\n        env:\n          CI: true",
  );
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml"],
        readText: async () => badWorkflow,
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("unapproved step"),
  });
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml"],
        readText: async () => "name: Validation\non: {}\njobs: {}",
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("validation job with steps"),
  });
});
test("accepts safe literal reporting and rejects unsafe reporting", async () => {
  const safe = validWorkflow.replace(
    "      - run: npm -g install npm@latest",
    "      - run: echo 'Install $LATEST & check > output'\n      - run: printf \"Ready & complete\"\n      - run: npm -g install npm@latest",
  );
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml"],
        readText: async () => safe,
      },
    }),
  ).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
  for (const replacement of [
    'echo "$TOKEN"',
    "echo 'literal' > output",
    "echo 'literal' && npm ci",
  ]) {
    const unsafe = safe.replace("echo 'Install $LATEST & check > output'", replacement);
    await expect(
      run({
        repositoryInventory: {
          files: async () => [".github/workflows/ci.yaml"],
          readText: async () => unsafe,
        },
      }),
    ).resolves.toMatchObject({
      message: expect.stringContaining("unapproved step"),
    });
  }
});
test("rejects multiple validation jobs, job conditions, and unsafe permissions", async () => {
  const invalid = validWorkflow
    .replace(
      "    permissions:\n      contents: read",
      "    if: false\n    continue-on-error: true\n    permissions:\n      contents: write",
    )
    .replace(
      "      - run: npm test",
      "      - run: npm test\n  other:\n    runs-on: ubuntu-latest\n    steps: []",
    );
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml"],
        readText: async () => invalid,
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("one validation job"),
  });
});
test("handles a workflow with no jobs map or runner label", async () => {
  const noRunner = validWorkflow.replace("    runs-on: ubuntu-latest\n", "");
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml"],
        readText: async () => noRunner,
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("expected runner ubuntu-latest"),
  });
});
test("rejects malformed workflow file inventories", async () => {
  await expect(
    run({
      repositoryInventory: {
        files: async () => [".github/workflows/ci.yaml"],
        readText: async () => "jobs: {}",
      },
    }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("must enable push"),
  });
});

let originalActions;
setupEnvironment(() => {
  originalActions = process.env.GITHUB_ACTIONS;
  process.env.GITHUB_ACTIONS = "false";
});
restoreEnvironment(() => {
  if (originalActions === undefined) delete process.env.GITHUB_ACTIONS;
  else process.env.GITHUB_ACTIONS = originalActions;
});
