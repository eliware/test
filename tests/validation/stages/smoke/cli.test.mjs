import { expect, jest, test } from "@jest/globals";
import runSmokeCli from "../../../../src/validation/stages/smoke/cli.mjs";

test("delegates invalid arguments to the CLI workflow", async () => {
  const write = jest.fn();
  await expect(runSmokeCli({ args: [], write })).resolves.toBe(18);
  expect(write).toHaveBeenCalledWith("Usage: npm run smoke -- --target <existing-consumer-path>");
});
