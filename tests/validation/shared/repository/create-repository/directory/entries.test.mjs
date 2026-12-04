import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";
import createRepositoryDirectoryEntries from "../../../../../../src/validation/shared/repository/create-repository/directory/entries.mjs";
const fileEntry = (name) => ({
  name,
  isFile: () => true,
  isDirectory: () => false,
});
test("projects unexpanded directory entries from scoped inventory discovery", async () => {
  const entriesUnder = jest.fn(async () => [
    {
      path: "src",
      type: "directory",
    },
    {
      path: "src/entry.mjs",
      type: "file",
    },
  ]);
  const readDirectory = jest.fn();
  const directoryEntries = createRepositoryDirectoryEntries({
    root: "/repo",
    entries: jest.fn(),
    entriesUnder,
    readDirectory,
    hasFullDiscovery: () => false,
  });
  const traversal = {
    maxDepth: 7,
    includeGenerated: true,
  };
  const scopedEntries = await directoryEntries("/repo/src", traversal);
  expect(scopedEntries).toMatchObject([
    {
      name: "entry.mjs",
      path: "src/entry.mjs",
    },
  ]);
  expect(scopedEntries[0].isFile()).toBe(true);
  expect(scopedEntries[0].isDirectory()).toBe(false);
  expect(entriesUnder).toHaveBeenCalledWith("/repo/src", null, traversal);
  expect(readDirectory).not.toHaveBeenCalled();
  await expect(directoryEntries("/repo/missing")).rejects.toMatchObject({
    code: "ENOENT",
  });
});
test("projects indexed records and rebuilds the index when discovery changes", async () => {
  const initial = [
    {
      path: "README.md",
      type: "file",
    },
    {
      path: "src",
      type: "directory",
    },
    {
      path: "src/index.mjs",
      type: "file",
    },
  ];
  let current = initial;
  const discovery = jest.fn(async () => current);
  const directoryEntries = createRepositoryDirectoryEntries({
    root: "/repo",
    entries: () => discovery(),
    entriesUnder: jest.fn(),
    readDirectory: jest.fn(),
    hasFullDiscovery: () => true,
  });
  const rootEntries = await directoryEntries("/repo");
  expect(rootEntries).toMatchObject([
    {
      name: "README.md",
      path: "README.md",
    },
    {
      name: "src",
      path: "src",
    },
  ]);
  expect(rootEntries[0].isFile()).toBe(true);
  expect(rootEntries[1].isDirectory()).toBe(true);
  const sourceEntries = await directoryEntries("/repo/src");
  expect(sourceEntries).toMatchObject([
    {
      name: "index.mjs",
      path: "src/index.mjs",
    },
  ]);
  expect(sourceEntries[0].isFile()).toBe(true);
  expect(sourceEntries[0].isDirectory()).toBe(false);
  await expect(directoryEntries("/repo/src")).resolves.toBe(sourceEntries);
  current = [
    ...initial,
    {
      path: "src/new.mjs",
      type: "file",
    },
  ];
  await expect(directoryEntries("/repo/src")).resolves.toMatchObject([
    {
      name: "index.mjs",
      path: "src/index.mjs",
    },
    {
      name: "new.mjs",
      path: "src/new.mjs",
    },
  ]);
  expect(discovery).toHaveBeenCalledTimes(4);
});
test("reads direct descendants of discovered generated directories", async () => {
  const readDirectory = jest.fn(async () => [fileEntry("app.js")]);
  const statDirectory = jest.fn(async () => ({
    isDirectory: () => true,
  }));
  const directoryEntries = createRepositoryDirectoryEntries({
    root: "/repo",
    entries: jest.fn(async () => [
      {
        path: "src",
        type: "directory",
      },
      {
        path: "src/coverage",
        type: "directory",
      },
    ]),
    entriesUnder: jest.fn(),
    readDirectory,
    statDirectory,
    hasFullDiscovery: () => true,
  });
  await expect(directoryEntries("/repo/src/coverage/reports")).resolves.toMatchObject([
    {
      name: "app.js",
      path: "src/coverage/reports/app.js",
    },
  ]);
  expect(readDirectory).toHaveBeenCalledWith(join("/repo", "src/coverage/reports"));
  expect(statDirectory).toHaveBeenCalledWith(join("/repo", "src/coverage/reports"), {
    bigint: true,
  });
});
test("refreshes generated directory entries after indexed discovery", async () => {
  const readDirectory = jest
    .fn()
    .mockResolvedValueOnce([fileEntry("old.js")])
    .mockResolvedValueOnce([fileEntry("new.js")]);
  const directoryEntries = createRepositoryDirectoryEntries({
    root: "/repo",
    entries: jest.fn(async () => [
      { path: "dist", type: "directory" },
      { path: "dist/old.js", type: "file" },
    ]),
    entriesUnder: jest.fn(),
    readDirectory,
    statDirectory: jest.fn(async () => ({ isDirectory: () => true })),
    hasFullDiscovery: () => true,
  });
  await expect(directoryEntries("/repo/dist")).resolves.toMatchObject([
    { name: "old.js", path: "dist/old.js" },
  ]);
  await expect(directoryEntries("/repo/dist")).resolves.toMatchObject([
    { name: "new.js", path: "dist/new.js" },
  ]);
});
test("reads nested real directories beneath a pruned generated ancestor", async () => {
  const readDirectory = jest.fn(async () => [fileEntry("report.json")]);
  const directoryEntries = createRepositoryDirectoryEntries({
    root: "/repo",
    entries: jest.fn(async () => [
      {
        path: "dist",
        type: "directory",
      },
    ]),
    entriesUnder: jest.fn(),
    readDirectory,
    statDirectory: jest.fn(async () => ({
      isDirectory: () => true,
    })),
    hasFullDiscovery: () => true,
  });
  await expect(directoryEntries("/repo/dist/reports/current")).resolves.toMatchObject([
    {
      name: "report.json",
      path: "dist/reports/current/report.json",
    },
  ]);
  expect(readDirectory).toHaveBeenCalledWith(join("/repo", "dist/reports/current"));
});
test("stats missing generated descendants and rejects them before readdir", async () => {
  const missingError = Object.assign(new Error("missing generated descendant"), {
    code: "ENOENT",
  });
  const readDirectory = jest.fn();
  const directoryEntries = createRepositoryDirectoryEntries({
    root: "/repo",
    entries: jest.fn(async () => [
      {
        path: "dist",
        type: "directory",
      },
    ]),
    entriesUnder: jest.fn(),
    readDirectory,
    statDirectory: jest.fn(async () => {
      throw missingError;
    }),
    hasFullDiscovery: () => true,
  });
  await expect(directoryEntries("/repo/dist/missing")).rejects.toBe(missingError);
  expect(readDirectory).not.toHaveBeenCalled();
});
test("stats file paths beneath a generated directory and rejects before readdir", async () => {
  const readDirectory = jest.fn();
  const directoryEntries = createRepositoryDirectoryEntries({
    root: "/repo",
    entries: jest.fn(async () => [
      {
        path: "dist",
        type: "directory",
      },
    ]),
    entriesUnder: jest.fn(),
    readDirectory,
    statDirectory: jest.fn(async () => ({
      isDirectory: () => false,
    })),
    hasFullDiscovery: () => true,
  });
  await expect(directoryEntries("/repo/dist/file.js")).rejects.toMatchObject({
    code: "ENOTDIR",
  });
  expect(readDirectory).not.toHaveBeenCalled();
});
test("rejects descendants beneath a file in a pruned generated tree", async () => {
  const readDirectory = jest.fn();
  const statDirectory = jest.fn(async (path) => ({
    isDirectory: () => path !== join("/repo", "dist", "file.js"),
  }));
  const directoryEntries = createRepositoryDirectoryEntries({
    root: "/repo",
    entries: jest.fn(async () => [{ path: "dist", type: "directory" }]),
    entriesUnder: jest.fn(),
    readDirectory,
    statDirectory,
    hasFullDiscovery: () => true,
  });
  await expect(directoryEntries("/repo/dist/file.js/child")).rejects.toMatchObject({
    code: "ENOTDIR",
  });
  expect(statDirectory).toHaveBeenCalledWith(join("/repo", "dist", "file.js"), {
    bigint: true,
  });
  expect(readDirectory).not.toHaveBeenCalled();
});
test("rejects unknown and external directory paths", async () => {
  const directoryEntries = createRepositoryDirectoryEntries({
    root: "/repo",
    entries: jest.fn(async () => []),
    entriesUnder: jest.fn(),
    readDirectory: jest.fn(),
    hasFullDiscovery: () => true,
  });
  await expect(directoryEntries("/repo/missing")).rejects.toMatchObject({
    code: "ENOENT",
  });
  await expect(directoryEntries("/outside")).rejects.toThrow("inside the repository");
});
