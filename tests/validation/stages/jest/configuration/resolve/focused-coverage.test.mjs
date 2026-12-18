import { beforeEach, expect, jest, test } from "@jest/globals";
import { join } from "node:path";
const lstat = jest.fn();
const access = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  lstat,
  access,
  default: access,
}));
const resolveFocusedCoverage = (
  await import("../../../../../../src/validation/stages/jest/configuration/resolve/focused-coverage.mjs")
).default;
const root = "C:/repo";
beforeEach(() => {
  access.mockReset().mockResolvedValue(undefined);
  lstat.mockReset().mockImplementation(async (path) => ({
    isFile: () => path.includes("."),
    isDirectory: () => !path.includes("."),
  }));
});
test("maps mirrored tests across root, case, and separator variants", async () => {
  for (const focusedPath of [
    "tests/sample.test.mjs",
    "tests\\sample.test.mjs",
    "test/sample.test.mjs",
    "Tests/sample.test.mjs",
  ]) {
    await expect(resolveFocusedCoverage(root, focusedPath)).resolves.toEqual([
      "--collectCoverageFrom",
      "src/sample.mjs",
      "--coverageThreshold",
      '{"./src/sample.mjs":{"branches":100,"functions":100,"lines":100,"statements":100}}',
    ]);
  }
  expect(access).toHaveBeenCalledWith(join(root, "src", "sample.mjs"));
});
test("selects coverage for each focused test source", async () => {
  await expect(
    resolveFocusedCoverage(root, ["tests/one.test.mjs", "tests/nested/two.spec.mjs"]),
  ).resolves.toEqual([
    "--collectCoverageFrom",
    "src/one.mjs",
    "--collectCoverageFrom",
    "src/nested/two.mjs",
    "--coverageThreshold",
    '{"./src/one.mjs":{"branches":100,"functions":100,"lines":100,"statements":100},"./src/nested/two.mjs":{"branches":100,"functions":100,"lines":100,"statements":100}}',
  ]);
});
test("maps typed tests to native ESM sources and preserves other extensions", async () => {
  const focusedPaths = ["tests/sample.test.mts", "tests/sample.test.cts"];
  await expect(resolveFocusedCoverage(root, focusedPaths)).resolves.toEqual([
    "--collectCoverageFrom",
    "src/sample.mjs",
    "--coverageThreshold",
    '{"./src/sample.mjs":{"branches":100,"functions":100,"lines":100,"statements":100}}',
  ]);
  for (const extension of ["js", "jsx", "ts", "tsx", "mjs", "cjs"]) {
    await expect(resolveFocusedCoverage(root, `tests/example.test.${extension}`)).resolves.toEqual([
      "--collectCoverageFrom",
      `src/example.${extension}`,
      "--coverageThreshold",
      `{"./src/example.${extension}":{"branches":100,"functions":100,"lines":100,"statements":100}}`,
    ]);
  }
});
test("ignores aggregate and non-test arguments", async () => {
  await expect(resolveFocusedCoverage(root, null)).resolves.toEqual([]);
  await expect(resolveFocusedCoverage(root, "README.md")).resolves.toEqual([]);
  await expect(resolveFocusedCoverage(root, "tests/sample.mjs")).resolves.toEqual([]);
  await expect(resolveFocusedCoverage(root, "specs/sample.spec.mjs")).resolves.toEqual([]);
  expect(access).not.toHaveBeenCalled();
});
test("rejects focused tests without a mirrored source file", async () => {
  access.mockRejectedValue(new Error("missing source"));
  await expect(resolveFocusedCoverage(root, "tests/missing.test.mjs")).rejects.toThrow(
    "Focused test has no mirrored source file: src/missing.mjs.",
  );
});

test("rejects linked parents and nonregular sources before coverage", async () => {
  for (const path of ["src", "src/link", "src/link/sample.mjs"]) {
    lstat.mockImplementation(async (file) => ({
      isDirectory: () => file !== join(root, path),
      isFile: () => file !== join(root, path),
    }));
    await expect(resolveFocusedCoverage(root, "tests/link/sample.test.mjs")).rejects.toThrow(
      "no mirrored source",
    );
  }
  await expect(resolveFocusedCoverage(root, "tests/../sample.test.mjs")).rejects.toThrow(
    "no mirrored source",
  );
  expect(access).not.toHaveBeenCalled();
});
