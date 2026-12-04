import { expect, jest, test } from "@jest/globals";
import validateEntrypointFilesystem from "../../../../../../src/checks/application/E-0.1.4.1.1/validate/entrypoint/filesystem.mjs";

test("collects package entrypoints and checks them under the target root", async () => {
  const lstat = jest.fn(async () => ({
    isFile: () => false,
    isDirectory: () => true,
    isSymbolicLink: () => false,
  }));
  lstat.mockImplementation(async (path) => ({
    isFile: () => !String(path).endsWith("bin"),
    isDirectory: () => String(path).endsWith("bin"),
    isSymbolicLink: () => false,
  }));
  const result = await validateEntrypointFilesystem(
    {
      root: "/repo",
      packageJson: {
        bin: {
          app: "bin/app.mjs",
        },
        main: "src/index.mjs",
      },
    },
    { lstat },
  );
  expect(result.targets).toEqual(["bin/app.mjs"]);
  expect(result.errors).toEqual([]);
  expect(lstat).toHaveBeenCalledWith(expect.stringContaining("bin"));
});

test("uses the stat adapter when lstat is absent", async () => {
  const stat = jest.fn(async () => ({
    isFile: () => false,
    isDirectory: () => true,
    isSymbolicLink: () => false,
  }));
  stat.mockImplementation(async (path) => ({
    isFile: () => !String(path).endsWith("bin"),
    isDirectory: () => String(path).endsWith("bin"),
    isSymbolicLink: () => false,
  }));
  await expect(
    validateEntrypointFilesystem({ packageJson: { bin: "bin/app.mjs" } }, { stat }),
  ).resolves.toMatchObject({ targets: ["bin/app.mjs"], errors: [] });
  expect(stat).toHaveBeenCalled();
});

test("uses defaults when context and filesystem adapters are omitted", async () => {
  await expect(validateEntrypointFilesystem()).resolves.toEqual({ targets: [], errors: [] });
});
