import { expect, test } from "@jest/globals";
import validateLibrarySourcePolicy from "../../../../../src/checks/library/E-0.1.3.1.1/validate-library/source-policy.mjs";

test("accepts an empty source inventory", async () => {
  await expect(
    validateLibrarySourcePolicy([], { readText: async () => "" }, {}, "/repo"),
  ).resolves.toEqual([]);
});
