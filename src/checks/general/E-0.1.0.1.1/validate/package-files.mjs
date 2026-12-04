import { readFile, stat } from "node:fs/promises";
import validateLicenseContent, { expectedLicense } from "./license-content.mjs";
import validateRequiredPackageFiles from "./required-package-files.mjs";

export default async function validatePackageFiles(root, dependencies = {}) {
  const errors = await validateRequiredPackageFiles(root, {
    getStat: dependencies.getStat ?? stat,
  });
  errors.push(
    ...(await validateLicenseContent(root, dependencies.read ?? readFile, expectedLicense)),
  );
  return errors;
}
