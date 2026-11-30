import { expect, test } from "@jest/globals";
import { ruleId } from "../../../src/checks/application/E-0.1.4.1.1.mjs";
import run from "../../../src/checks/application/E-0.1.4.1.1.mjs";
test("returns the public pass and fail rule result shapes", async () => {
  await expect(run()).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
  await expect(
    run(
      {
        root: ".",
        packageJson: {
          bin: "bin/missing.mjs",
        },
      },
      {
        lstat: async () => ({
          isFile: () => false,
          isDirectory: () => false,
          isSymbolicLink: () => false,
        }),
      },
    ),
  ).resolves.toMatchObject({ ruleId, status: "fail", message: expect.any(String) });
});
