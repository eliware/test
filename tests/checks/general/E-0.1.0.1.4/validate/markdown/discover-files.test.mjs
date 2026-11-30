import { expect, jest, test } from "@jest/globals";
const findMarkdownFiles = jest.fn();
jest.unstable_mockModule(
  "../../../../../../src/checks/general/E-0.1.0.1.4/find-markdown-files.mjs",
  () => ({
    default: findMarkdownFiles,
  }),
);
const discoverMarkdownFiles = (
  await import("../../../../../../src/checks/general/E-0.1.0.1.4/validate/markdown/discover-files.mjs")
).default;

test("uses inventory documentation discovery when available", async () => {
  const documentationFiles = jest.fn(async () => ["README.md"]);
  await expect(
    discoverMarkdownFiles("/repo", { repositoryInventory: { documentationFiles } }),
  ).resolves.toEqual(["README.md"]);
  expect(documentationFiles).toHaveBeenCalledWith({
    directory: "/repo",
    predicate: expect.any(Function),
  });
});

test("falls back to filesystem Markdown discovery", async () => {
  findMarkdownFiles.mockResolvedValueOnce(["README.md"]);
  await expect(discoverMarkdownFiles("/repo", {})).resolves.toEqual(["README.md"]);
  expect(findMarkdownFiles).toHaveBeenCalledWith("/repo");
});
