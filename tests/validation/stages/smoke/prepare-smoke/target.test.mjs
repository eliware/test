import { beforeEach, expect, jest, test } from "@jest/globals";
import { join } from "node:path";
import { packageJson } from "../../../../../test-fixtures/helpers/smoke-package.mjs";

const readFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readFile, default: readFile }));
const prepareSmokeTarget = (
  await import("../../../../../src/validation/stages/smoke/prepare-smoke/target.mjs")
).default;
const targetRoot = "C:/consumer";
const assertIdentity = jest.fn(async () => undefined);
const targetResolution = { targetRoot, assertIdentity };
const targetPackage = {
  scripts: { test: "eliware-test" },
  dependencies: { "@eliware/test": packageJson.version },
};

function setConsumerFiles() {
  readFile
    .mockResolvedValueOnce(JSON.stringify(targetPackage))
    .mockResolvedValueOnce("installed tree lock")
    .mockResolvedValueOnce(JSON.stringify({ name: "@eliware/test", version: packageJson.version }));
}

beforeEach(() => readFile.mockReset());

test("loads the consumer and builds a target context", async () => {
  setConsumerFiles();
  const context = await prepareSmokeTarget({ targetResolution, packageJson });
  expect(context).toMatchObject({ targetRoot, binNames: ["eliware-test"] });
  expect(context.childEnv).toMatchObject(process.env);
  expect(context.childEnv).not.toBe(process.env);
  await expect(context.assertTargetIdentity()).resolves.toBeUndefined();
  expect(readFile).toHaveBeenNthCalledWith(1, join(targetRoot, "package.json"), "utf8");
});

test("returns an error when the consumer package cannot load", async () => {
  readFile.mockRejectedValue(new Error("missing package"));
  await expect(prepareSmokeTarget({ targetResolution, packageJson })).resolves.toMatchObject({
    error: expect.stringContaining("existing npm repository"),
  });
});
