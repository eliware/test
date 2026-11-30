import { expect, test } from "@jest/globals";
import createDocumentationFileView from "../../../../../../src/validation/shared/repository/create-repository/inventory/documentation.mjs";

test("builds a documentation view from scoped repository entries", async () => {
  const documentationFiles = createDocumentationFileView("/repo", async () => [
    {
      path: "docs",
      type: "directory",
      depth: 1,
    },
    {
      path: "docs/guide.md",
      type: "file",
      depth: 1,
    },
  ]);
  await expect(
    documentationFiles({
      directory: "/repo/docs",
    }),
  ).resolves.toEqual(["guide.md"]);
});
