import { expect, test } from "@jest/globals";
import createRepositoryInventory from "../../../../../../../../src/validation/shared/repository/create-repository/inventory.mjs";
import createDocumentationTraversalSelection from "../../../../../../../../src/validation/shared/repository/create-repository/inventory/documentation/select/traversal.mjs";
function createSelection(overrides = {}) {
  return createDocumentationTraversalSelection({
    base: "docs",
    prefix: "docs/",
    predicate: () => true,
    maxDepth: 5,
    maxFiles: 10,
    includeGenerated: false,
    directory: "/repo/docs",
    ...overrides,
  });
}
test("selects callback-matched files and skips excluded paths", () => {
  const selection = createSelection({
    predicate: (name) => name.endsWith(".md"),
  });
  for (const path of [
    "docs/guide.md",
    "docs/notes.txt",
    "docs/build/generated.md",
    "docs/node_modules/dependency.md",
    "docs/test-results/result.md",
  ])
    selection.onFile(path);
  expect(selection.maxDepthFilter("docs/guide.md")).toBe(true);
  expect(selection.maxDepthFilter("docs/dist/generated.md")).toBe(false);
  expect(
    selection.select([
      {
        path: "docs",
        type: "directory",
      },
      {
        path: "docs/guide.md",
        type: "file",
      },
      {
        path: "docs/notes.txt",
        type: "file",
      },
      {
        path: "docs/build/generated.md",
        type: "file",
      },
      {
        path: "docs/node_modules/dependency.md",
        type: "file",
      },
    ]),
  ).toEqual(["guide.md"]);
});
test("uses records when traversal does not report callbacks", () => {
  const selection = createSelection({
    predicate: (name) => name.endsWith(".md"),
  });
  expect(
    selection.select([
      {
        path: "docs",
        type: "directory",
      },
      {
        path: "docs/guide.md",
        type: "file",
      },
      {
        path: "docs/notes.txt",
        type: "file",
      },
    ]),
  ).toEqual(["guide.md"]);
});
test("includes generated paths when requested", () => {
  const selection = createSelection({
    includeGenerated: true,
  });
  selection.onFile("docs/build/generated.md");
  expect(selection.maxDepthFilter("docs/build/generated.md")).toBe(true);
  expect(
    selection.select([
      {
        path: "docs",
        type: "directory",
      },
      {
        path: "docs/build",
        type: "directory",
      },
      {
        path: "docs/build/generated.md",
        type: "file",
      },
    ]),
  ).toEqual(["build/generated.md"]);
});
test("reports missing directories and traversal limits", () => {
  expect(() => createSelection().select([])).toThrow("ENOENT");
  const depthLimited = createSelection({
    maxDepth: 0,
  });
  expect(() =>
    depthLimited.select([
      {
        path: "docs",
        type: "directory",
      },
      {
        path: "docs/nested",
        type: "directory",
      },
    ]),
  ).toThrow("depth limit");
});

test("enforces depth and file limits during lazy repository traversal", async () => {
  const findEntries = async (_root, _readDirectory, options) => {
    options.onFile("docs/nested/one.md");
    options.onFile("docs/nested/two.md");
    return [
      { path: "docs", type: "directory", depth: 1 },
      { path: "docs/nested", type: "directory", depth: 2 },
      { path: "docs/nested/one.md", type: "file", depth: 2 },
      { path: "docs/nested/two.md", type: "file", depth: 2 },
    ];
  };
  const inventory = createRepositoryInventory("/repo", { findEntries });
  await expect(
    inventory.documentationFiles({ directory: "/repo/docs", maxFiles: 1 }),
  ).rejects.toThrow("file limit");
  await expect(
    inventory.documentationFiles({ directory: "/repo/docs", maxDepth: 0 }),
  ).rejects.toThrow("depth limit");
});

test("enforces result limits when traversal does not report file callbacks", async () => {
  const inventory = createRepositoryInventory("/repo", {
    findEntries: async () => [
      { path: "docs", type: "directory", depth: 1 },
      { path: "docs/one.md", type: "file", depth: 1 },
      { path: "docs/two.md", type: "file", depth: 1 },
    ],
  });
  await expect(
    inventory.documentationFiles({ directory: "/repo/docs", maxFiles: 1 }),
  ).rejects.toThrow("file limit");
});

test("counts nonmatching files against lazy traversal limits", async () => {
  const inventory = createRepositoryInventory("/repo", {
    findEntries: async (_root, _readDirectory, options) => {
      options.onFile("docs/one.json");
      options.onFile("docs/two.json");
      return [
        { path: "docs", type: "directory", depth: 1 },
        { path: "docs/one.json", type: "file", depth: 1 },
        { path: "docs/two.json", type: "file", depth: 1 },
      ];
    },
  });
  await expect(
    inventory.documentationFiles({
      directory: "/repo/docs",
      predicate: (name) => name.endsWith(".md"),
      maxFiles: 1,
    }),
  ).rejects.toThrow("file limit");
});

test("includes generated documentation only when requested", async () => {
  const records = [
    { path: "docs", type: "directory", depth: 1 },
    { path: "docs/build", type: "directory", depth: 2 },
    { path: "docs/index.md", type: "file", depth: 1 },
    { path: "docs/build/generated.md", type: "file", depth: 2 },
  ];
  const included = createRepositoryInventory("/repo", { findEntries: async () => records });
  const excluded = createRepositoryInventory("/repo", { findEntries: async () => records });
  await expect(
    included.documentationFiles({ directory: "/repo/docs", includeGenerated: true }),
  ).resolves.toEqual(["index.md", "build/generated.md"]);
  await expect(excluded.documentationFiles({ directory: "/repo/docs" })).resolves.toEqual([
    "index.md",
  ]);
});

test("checks returned files that lack traversal callbacks", () => {
  const selection = createSelection({ predicate: (name) => /\.(md|js)$/u.test(name) });
  selection.onFile("docs/one.md");
  selection.onFile("docs/notes.txt");
  expect(
    selection.select([
      { path: "docs", type: "directory" },
      ...["one.md", "notes.txt", "two.md", "three.js", "four.txt"].map((name) => ({
        path: "docs/" + name,
        type: "file",
      })),
    ]),
  ).toEqual(["one.md", "two.md", "three.js"]);
});
