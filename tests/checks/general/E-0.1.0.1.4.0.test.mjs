import { expect, test } from "@jest/globals";
import run, { ruleId } from "../../../src/checks/general/E-0.1.0.1.4.0.mjs";

const inventory = {
  files: async () => ["specs/example.yaml"],
  readText: async () => "valid: true\n",
};

test("passes when repository YAML line counts meet the limit", async () => {
  await expect(run({ repositoryInventory: inventory })).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});

test("reports line-count failures under its own rule ID", async () => {
  const result = await run({
    repositoryInventory: {
      files: async () => ["docs/large.yaml"],
      readText: async () => `${"#\n".repeat(1000)}#`,
    },
  });
  expect(result).toMatchObject({
    ruleId,
    status: "fail",
    message: "docs/large.yaml has 1001 lines. limit is 1000.",
  });
});

test("reports when the inventory is missing", async () => {
  await expect(run()).resolves.toMatchObject({
    ruleId,
    status: "fail",
    message: "YAML line counts could not be inspected.",
  });
});
