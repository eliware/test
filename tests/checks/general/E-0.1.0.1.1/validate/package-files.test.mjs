import { expect, test } from "@jest/globals";
import validatePackageFiles from "../../../../../src/checks/general/E-0.1.0.1.1/validate/package-files.mjs";

test("combines required-file and license diagnostics", async () => {
  const errors = await validatePackageFiles("/repo", {
    getStat: async (path) => {
      if (path.endsWith("README.md")) throw new Error("missing");
      return { isFile: () => true };
    },
    read: async () => "invalid license",
  });
  expect(errors).toContain("README.md is required at the repository root.");
  expect(errors).toContain("LICENSE must contain the complete approved MIT text.");
});

test("uses filesystem defaults when adapters are omitted", async () => {
  await expect(validatePackageFiles("missing-package-root")).resolves.toHaveLength(9);
});
