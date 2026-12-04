import { expect, test } from "@jest/globals";
import validatePackageContract from "../../../../../../src/checks/general/E-0.1.0.1.1/validate/package/contract.mjs";

test("combines package metadata and canonical key order diagnostics", () => {
  const errors = validatePackageContract({
    version: "17.0.0",
    name: "fixture",
  });
  expect(errors).toContain("package.json.name must be a scoped @eliware name.");
  expect(errors).toEqual(expect.arrayContaining([expect.stringContaining("canonical order")]));
});
