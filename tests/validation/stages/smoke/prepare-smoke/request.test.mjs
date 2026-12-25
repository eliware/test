import { beforeEach, expect, jest, test } from "@jest/globals";
import { resolve } from "node:path";
import { packageJson } from "../../../../../test-fixtures/helpers/smoke-package.mjs";

const lstat = jest.fn();
const realpath = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ lstat, realpath }));
const prepareSmokeRequest = (
  await import("../../../../../src/validation/stages/smoke/prepare-smoke/request.mjs")
).default;
const root = resolve("/source");
const target = resolve("/consumer");
const identity = () => ({ dev: 1, ino: 2, birthtimeMs: 3, isDirectory: () => true });

beforeEach(() => {
  realpath.mockReset().mockImplementation(async (path) => path);
  lstat.mockReset().mockResolvedValue(identity());
});

test("returns request errors before it inspects the target", async () => {
  await expect(prepareSmokeRequest({ root, target: "", packageJson })).resolves.toMatchObject({
    error: expect.stringContaining("Supply one existing consumer"),
  });
  expect(lstat).not.toHaveBeenCalled();
});

test("returns target resolution errors", async () => {
  realpath.mockImplementation(async (path) => {
    if (path === target) throw new Error("missing target");
    return path;
  });
  await expect(prepareSmokeRequest({ root, target, packageJson })).resolves.toMatchObject({
    error: expect.stringContaining("both resolve"),
  });
});
