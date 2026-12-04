import validateInternalExportBarrels from "../../../../shared/validate-internal-export-barrels.mjs";
import validateImplementationPlacement from "../implementation-placement.mjs";
import validateSharedTestLayout from "../../../../shared/layout/validate-test-layout.mjs";
import validateExecutableTests from "../executable-tests.mjs";
import validateSingleDefaultMethods from "../../../../shared/single-default-methods.mjs";
export default async function validateApplicationLayout(context = {}) {
  const files = await context.repositoryInventory.files("all");
  const read = context.repositoryInventory.readText;
  const root = context.root ?? process.cwd();
  return [
    ...(await validateSharedTestLayout(files, read, root, validateExecutableTests)),
    ...validateImplementationPlacement(
      files,
      context.packageJson?.eliware?.apply ?? [],
      context.packageJson,
    ),
    ...(await validateInternalExportBarrels(files, read, context.packageJson ?? {}, root)),
    ...(await validateSingleDefaultMethods(files, read, context.packageJson ?? {}, root)),
  ];
}
