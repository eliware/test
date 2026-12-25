import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";

const readFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readFile, default: readFile }));
jest.unstable_mockModule(
  "../../../../../src/validation/stages/smoke/run/npm-consumer-smoke.mjs",
  () => ({ default: jest.fn() }),
);
const runSmokeCommand = (await import("../../../../../src/validation/stages/smoke/cli/command.mjs"))
  .default;

test("loads package metadata and runs the consumer smoke command", async () => {
  const packageJson = { name: "@eliware/test", version: "26.0.0" };
  readFile.mockResolvedValue(JSON.stringify(packageJson));
  const write = jest.fn();
  const smoke = jest.fn(async () => "Smoke passed: consumer");
  await expect(runSmokeCommand({ root: "/repo", target: "/consumer", write, smoke })).resolves.toBe(
    "Smoke passed: consumer",
  );
  expect(readFile).toHaveBeenCalledWith(join("/repo", "package.json"), "utf8");
  expect(smoke).toHaveBeenCalledWith({
    root: "/repo",
    packageJson,
    target: "/consumer",
    write,
  });
});
