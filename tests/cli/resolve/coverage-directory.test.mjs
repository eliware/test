import { beforeEach, expect, jest, test } from "@jest/globals";
import { dirname, join, resolve } from "node:path";

const directories = new Set();
const links = new Set();
const lstat = jest.fn(async (path) => {
  if (links.has(path)) return { isSymbolicLink: () => true, isDirectory: () => true };
  if (!directories.has(path)) throw Object.assign(new Error("missing"), { code: "ENOENT" });
  return { isSymbolicLink: () => false, isDirectory: () => true };
});
const mkdir = jest.fn(async (path) => directories.add(path));
jest.unstable_mockModule("node:fs/promises", () => ({ lstat, mkdir }));
const resolveDirectory = (await import("../../../src/cli/resolve/coverage-directory.mjs")).default;
const root = resolve("fixture");
const shared = resolve("shared");
beforeEach(() => {
  directories.clear();
  links.clear();
  jest.clearAllMocks();
});

test("defaults to the local coverage directory", async () => {
  await expect(resolveDirectory(root, {})).resolves.toBe(join(root, "coverage"));
});

test("isolates repositories while sharing the same directory across workspaces", async () => {
  const env = { ELIWARE_TEST_COVERAGE_ROOT: shared, GITHUB_REPOSITORY: "eliware/example" };
  const expected = join(shared, "eliware", "example");
  await expect(resolveDirectory(root, env)).resolves.toBe(expected);
  await expect(resolveDirectory(resolve("other"), env)).resolves.toBe(expected);
  await expect(
    resolveDirectory(root, { ...env, GITHUB_REPOSITORY: "other/example" }),
  ).resolves.toBe(join(shared, "other", "example"));
});

test.each(["", "relative", join(shared, "..", "escape") + "/../other"])(
  "rejects an unsafe root %s before writing",
  async (value) => {
    await expect(resolveDirectory(root, { ELIWARE_TEST_COVERAGE_ROOT: value })).rejects.toThrow();
    expect(mkdir).not.toHaveBeenCalled();
  },
);

test.each([undefined, "../repo", "owner/..", "owner/repo/extra", "owner/repo.git", "owner\\repo"])(
  "rejects an invalid repository identity %s",
  async (identity) => {
    await expect(
      resolveDirectory(root, {
        ELIWARE_TEST_COVERAGE_ROOT: shared,
        GITHUB_REPOSITORY: identity,
      }),
    ).rejects.toThrow();
    expect(mkdir).not.toHaveBeenCalled();
  },
);

test("rejects a symbolic link in the configured path", async () => {
  links.add(dirname(join(shared, "eliware", "example")));
  await expect(
    resolveDirectory(root, {
      ELIWARE_TEST_COVERAGE_ROOT: shared,
      GITHUB_REPOSITORY: "eliware/example",
    }),
  ).rejects.toThrow("real directories");
});

test("uses the invoking environment by default", async () => {
  const env = process.env;
  try {
    process.env = {};
    await expect(resolveDirectory(root)).resolves.toBe(join(root, "coverage"));
  } finally {
    process.env = env;
  }
});

test("handles a concurrent directory creation", async () => {
  const target = join(root, "coverage");
  mkdir.mockImplementation(async (path) => {
    directories.add(path);
    if (path === target) throw Object.assign(new Error("exists"), { code: "EEXIST" });
  });
  await expect(resolveDirectory(root, {})).resolves.toBe(target);
});

test("rejects a failed directory creation", async () => {
  const target = join(root, "coverage");
  mkdir.mockImplementation(async (path) => {
    if (path === target) throw Object.assign(new Error("denied"), { code: "EACCES" });
    directories.add(path);
  });
  await expect(resolveDirectory(root, {})).rejects.toThrow("denied");
});

test("rejects a directory replaced by a link during creation", async () => {
  const target = join(root, "coverage");
  mkdir.mockImplementation(async (path) => {
    directories.add(path);
    if (path === target) links.add(path);
  });
  await expect(resolveDirectory(root, {})).rejects.toThrow("real directories");
});
