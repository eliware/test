import { expect, test } from "@jest/globals";
import run, { ruleId } from "../../../src/checks/database/E-0.1.13.1.0.mjs";

test("reports database check results", async () => {
  expect(await run()).toMatchObject({ ruleId, status: "fail" });
  expect(await run({ repositoryInventory: { files: async () => [] } })).toMatchObject({
    ruleId,
    status: "pass",
  });
});
