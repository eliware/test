import { expect, jest, test } from "@jest/globals";
const defaultExecute = jest.fn().mockResolvedValue({ code: 0, stdout: "{}", stderr: "" });
jest.unstable_mockModule("../../../../src/validation/shared/process/run/child.mjs", () => ({
  runChild: defaultExecute,
  default: defaultExecute,
}));
const executeNpmOutdated = (
  await import("../../../../src/validation/stages/outdated/execute-npm-outdated.mjs")
).default;

test("runs npm outdated with JSON output and bounded diagnostics", async () => {
  const execute = jest.fn().mockResolvedValue({ code: 0, stdout: "{}", stderr: "" });
  await executeNpmOutdated("C:/repo", {
    env: { PATH: "tools" },
    execute,
    platform: "linux",
    execPath: "node",
  });
  expect(execute).toHaveBeenCalledWith(
    "npm",
    ["outdated", "--json"],
    expect.objectContaining({
      cwd: "C:/repo",
      detached: true,
      maxOutputLength: 100_000,
      env: expect.objectContaining({ npm_config_loglevel: "error" }),
    }),
  );
});

test("uses default command execution settings", async () => {
  await executeNpmOutdated("C:/repo");
  expect(defaultExecute).toHaveBeenCalledWith(
    expect.any(String),
    expect.arrayContaining(["outdated", "--json"]),
    expect.objectContaining({ cwd: "C:/repo", maxOutputLength: 100_000 }),
  );
});
