import { expect, test } from "@jest/globals";
import validateKnitConfiguration from "../../../../src/checks/general/E-0.1.0.1.6/validate-knit-configuration.mjs";
const validCommands = ["git pull", "npm ci", "npm test"];
const deploy = (commands = validCommands) =>
  `version: 1\non:\n  push:\n    deployments:\n      - target: nas\n        cwd: /app\n        timeoutMs: 300000\n        commands:\n${commands.map((item) => `          - ${item}`).join("\n")}\n`;
const inventory = (text, files = [".knit/deploy.yaml"]) => ({
  files: async () => files,
  readText: async () => text,
});
test("validates Knit deployment and command configuration", async () => {
  await expect(validateKnitConfiguration(inventory(deploy()))).resolves.toEqual([]);
});
test("accepts extra validation commands through declared package scripts", async () => {
  await expect(
    validateKnitConfiguration(inventory(deploy([...validCommands, "npm run validate"])), {
      scripts: {
        validate: "netdoc --validate",
      },
    }),
  ).resolves.toEqual([]);
});
test("rejects direct validation commands in Knit deployment configuration", async () => {
  await expect(
    validateKnitConfiguration(inventory(deploy([...validCommands, "codescope all"])), {
      scripts: {
        validate: "netdoc --validate",
      },
    }),
  ).resolves.toContain(
    ".knit/deploy.yaml commands field 1 command 4 must call a declared package script with npm run <name>.",
  );
});
test("checks timeout ranges for push and tag deployments", async () => {
  const tag = `  tags:\n    v*:\n      deployments:\n        - target: windows\n          cwd: /app\n          timeoutMs: 0\n          commands:\n${validCommands.map((item) => `            - ${item}`).join("\n")}\n`;
  await expect(validateKnitConfiguration(inventory(`${deploy()}${tag}`))).resolves.toContain(
    ".knit/deploy.yaml tag v* deployment 1 timeoutMs must be an integer from 1 to 300000.",
  );
  await expect(
    validateKnitConfiguration(inventory(deploy().replace("timeoutMs: 300000", "timeoutMs: 0"))),
  ).resolves.toContain(
    ".knit/deploy.yaml deployment 1 timeoutMs must be an integer from 1 to 300000.",
  );
});
test("accepts repository-specific deployment paths and quoted on keys", async () => {
  const source = deploy().replace("\non:", "\n'on':").replace("cwd: /app", "cwd: /workspace/app");
  await expect(validateKnitConfiguration(inventory(source))).resolves.toEqual([]);
});
test("reports missing inventory, missing files, and unreadable files", async () => {
  await expect(validateKnitConfiguration()).resolves.toEqual([
    "Knit configuration could not be inspected.",
  ]);
  await expect(validateKnitConfiguration(inventory("", [".knit/other.yaml"]))).resolves.toEqual([
    ".knit/deploy.yaml must be the only YAML file under .knit/.",
  ]);
  await expect(
    validateKnitConfiguration({
      files: async () => {
        throw new Error("inventory unavailable");
      },
      readText: async () => "",
    }),
  ).resolves.toEqual(["Knit configuration could not be inspected: inventory unavailable"]);
});
test("reports invalid YAML, multiple documents, missing deployments, and commands", async () => {
  await expect(validateKnitConfiguration(inventory("invalid: ["))).resolves.toEqual(
    expect.arrayContaining([expect.stringContaining("could not be parsed")]),
  );
  await expect(
    validateKnitConfiguration(inventory(`${deploy()}---\nversion: 1`)),
  ).resolves.toContain(".knit/deploy.yaml must contain exactly one document.");
  await expect(
    validateKnitConfiguration(inventory("version: 1\non:\n  push:\n    deployments: {}")),
  ).resolves.toContain(".knit/deploy.yaml push deployments must be an array.");
  await expect(
    validateKnitConfiguration(inventory("version: 1\non:\n  push:\n    deployments: []")),
  ).resolves.toEqual([]);
});

test("accepts empty deployments and independent target commands", async () => {
  await expect(
    validateKnitConfiguration(inventory("version: 1\non:\n  push:\n    deployments: []")),
  ).resolves.toEqual([]);
  const source = `version: 1
on:
  push:
    deployments:
      - target: nas
        cwd: /app
        commands: [git pull]
      - target: windows
        cwd: /app
        timeoutMs: 1000
        commands: [npm run check, npm test, npm ci, git pull]
`;
  await expect(
    validateKnitConfiguration(inventory(source), { scripts: { check: "tool" } }),
  ).resolves.toEqual([]);
  await expect(
    validateKnitConfiguration(inventory(source.replace("version: 1", "version: 2"))),
  ).resolves.toContain(".knit/deploy.yaml must define version 1 and push deployments.");
});
