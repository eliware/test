import { expect, test } from "@jest/globals";
import { ruleId } from "../../../src/checks/general/E-0.1.0.1.16.mjs";
import run from "../../../src/checks/general/E-0.1.0.1.16.mjs";

const directory = (name) => ({ name, isDirectory: () => true });
const file = (name) => ({ name, isDirectory: () => false });

function readTree(root, tree) {
  return async (path) => {
    const normalized = path.replaceAll("\\", "/");
    const relativePath = normalized === root ? "" : normalized.slice(root.length + 1);
    return tree.get(relativePath) ?? [];
  };
}

test("reports each empty directory and gives its repository-relative path", async () => {
  const root = "repo";
  const result = await run({
    root,
    ignoredPaths: new Set(),
    readDirectory: readTree(
      root,
      new Map([
        ["", [directory("empty"), directory("parent")]],
        ["empty", []],
        ["parent", [directory("child")]],
        ["parent/child", []],
      ]),
    ),
  });
  expect(result).toEqual({
    ruleId,
    status: "fail",
    message: "Empty directory: empty.\nEmpty directory: parent/child.",
  });
});

test("accepts directories with files, child directories, and a .gitkeep placeholder", async () => {
  const root = "repo";
  const result = await run({
    root,
    ignoredPaths: new Set(),
    readDirectory: readTree(
      root,
      new Map([
        ["", [directory("kept"), directory("nested")]],
        ["kept", [file(".gitkeep")]],
        ["nested", [file("data.txt"), directory("child")]],
        ["nested/child", [file("data.txt")]],
      ]),
    ),
  });
  expect(result).toEqual({ ruleId, status: "pass", message: "" });
});

test("skips Git ignored paths and built-in ignored directories", async () => {
  const root = "repo";
  const result = await run({
    root,
    ignoredPaths: new Set(["ignored"]),
    isIgnoredRepositoryPath: (path, paths) => paths.has(path),
    readDirectory: readTree(
      root,
      new Map([["", [directory(".git"), directory("node_modules"), directory("ignored")]]]),
    ),
  });
  expect(result).toEqual({ ruleId, status: "pass", message: "" });
});

test("treats a directory with only ignored entries as empty", async () => {
  const root = "repo";
  const result = await run({
    root,
    ignoredPaths: new Set(["mixed/ignored.txt"]),
    readDirectory: readTree(
      root,
      new Map([
        ["", [directory("mixed")]],
        ["mixed", [file("ignored.txt")]],
      ]),
    ),
  });
  expect(result.message).toBe("Empty directory: mixed.");
});

test("reports directory read failures", async () => {
  const result = await run({
    root: "repo",
    ignoredPaths: new Set(),
    readDirectory: async (path) => {
      if (path === "repo") return [directory("locked")];
      throw new Error("permission denied");
    },
  });
  expect(result).toMatchObject({
    ruleId,
    status: "fail",
    message: "Directory could not be inspected at locked: permission denied.",
  });
});

test("uses injected adapters and the current directory by default", async () => {
  const result = await run(undefined, {
    readDirectory: async () => [],
    findIgnoredRepositoryPaths: async () => new Set(),
    isIgnoredRepositoryPath: () => false,
  });
  expect(result).toEqual({ ruleId, status: "pass", message: "" });
});

test("uses ignored paths from injected dependencies", async () => {
  const result = await run(
    { root: "repo", readDirectory: async () => [] },
    {
      ignoredPaths: new Set(),
      findIgnoredRepositoryPaths: async () => new Set(["unused"]),
      isIgnoredRepositoryPath: () => false,
    },
  );
  expect(result).toEqual({ ruleId, status: "pass", message: "" });
});

test("reports when the default directory reader cannot open the root", async () => {
  const result = await run({ root: "missing-repository", ignoredPaths: new Set() });
  expect(result).toMatchObject({
    ruleId,
    status: "fail",
    message: expect.stringContaining("Directory could not be inspected at .:"),
  });
});
