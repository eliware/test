import { expect, test } from "@jest/globals";
import { ruleId } from "../../../src/checks/general/E-0.1.0.1.17.mjs";
import run from "../../../src/checks/general/E-0.1.0.1.17.mjs";
test("E-0.1.0.1.17 passes an empty consistent inventory", async () => {
  await expect(
    run({
      repositoryInventory: {
        files: async () => [],
        readText: async () => "",
      },
    }),
  ).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});
test("E-0.1.0.1.17 reports a layout validation failure", async () => {
  const result = await run({
    repositoryInventory: {
      files: async () => ["src/app.mjs"],
      readText: async () => "",
    },
  });
  expect(result).toMatchObject({
    ruleId,
    status: "fail",
  });
});
test("E-0.1.0.1.17 uses its default context", async () => {
  await expect(run(undefined)).rejects.toThrow();
});
