import { afterEach, expect, jest, test } from "@jest/globals";
import { packageVersion } from "../../../../../test-fixtures/helpers/project-version.mjs";
const readFile = jest.fn();
const runNpmConsumerSmoke = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readFile,
  default: readFile,
}));
jest.unstable_mockModule(
  "../../../../../src/validation/stages/smoke/run/npm-consumer-smoke.mjs",
  () => ({
    runNpmConsumerSmoke,
    default: runNpmConsumerSmoke,
  }),
);
const runSmokeCli = (await import("../../../../../src/validation/stages/smoke/cli/workflow.mjs"))
  .default;
afterEach(() => readFile.mockReset());
test("calls smoke with package metadata and reports a successful result", async () => {
  readFile.mockResolvedValue(
    JSON.stringify({
      name: "@eliware/test",
    }),
  );
  const write = jest.fn();
  const smoke = jest.fn(async () => `Smoke passed: @eliware/test@${packageVersion}`);
  await expect(
    runSmokeCli({
      args: ["--target", "consumer"],
      root: "repo",
      write,
      smoke,
    }),
  ).resolves.toBe(0);
  expect(readFile).toHaveBeenCalledWith(expect.stringMatching(/repo[\\/]package\.json$/), "utf8");
  expect(smoke).toHaveBeenCalledWith({
    root: "repo",
    packageJson: {
      name: "@eliware/test",
    },
    target: "consumer",
    write,
  });
});
test("reports usage without reading package metadata for invalid arguments", async () => {
  const write = jest.fn();
  await expect(
    runSmokeCli({
      args: [],
      root: "repo",
      write,
    }),
  ).resolves.toBe(18);
  expect(readFile).not.toHaveBeenCalled();
  expect(write).toHaveBeenCalledWith("Usage: npm run smoke -- --target <existing-consumer-path>");
});
test("reports smoke failures and package read errors", async () => {
  readFile.mockResolvedValue(
    JSON.stringify({
      name: "@eliware/test",
    }),
  );
  const write = jest.fn();
  await expect(
    runSmokeCli({
      args: ["--target", "consumer"],
      root: "repo",
      write,
      smoke: async () => "failed",
    }),
  ).resolves.toBe(17);
  readFile.mockRejectedValueOnce(new Error("missing package"));
  await expect(
    runSmokeCli({
      args: ["--target", "consumer"],
      root: "missing",
      write,
    }),
  ).resolves.toBe(17);
  expect(write).toHaveBeenCalledWith(expect.stringContaining("Tarball consumer smoke failed"));
});

test("uses the default root and writer for valid arguments", async () => {
  readFile.mockResolvedValue(JSON.stringify({ name: "@eliware/test" }));
  const write = jest.spyOn(console, "log").mockImplementation(() => {});
  const smoke = jest.fn(async () => "Smoke passed: consumer");
  try {
    await expect(runSmokeCli({ args: ["--target", "consumer"], smoke })).resolves.toBe(0);
    expect(smoke).toHaveBeenCalledWith({
      root: process.cwd(),
      packageJson: { name: "@eliware/test" },
      target: "consumer",
      write,
    });
    expect(write).toHaveBeenCalledWith("Smoke passed: consumer");
  } finally {
    write.mockRestore();
  }
});
