import { expect, test } from "@jest/globals";
import run from "../../../src/checks/application/E-0.1.4.1.1.mjs";
test("reports a missing application entrypoint target", async () => {
  await expect(
    run(
      {
        root: ".",
        packageJson: {
          bin: "bin/missing.mjs",
        },
      },
      {
        lstat: async (path) => ({
          isFile: () => false,
          isDirectory: () => path.endsWith("bin"),
          isSymbolicLink: () => false,
        }),
      },
    ),
  ).resolves.toMatchObject({
    status: "fail",
    message: "Entrypoint target must be an existing file: bin/missing.mjs.",
  });
});
test("allows applications without declared entrypoints", async () => {
  await expect(run()).resolves.toMatchObject({ status: "pass", message: "" });
});
