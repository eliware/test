import validateLibraryInternalExportBarrels from "./internal-export-barrels.mjs";
import validateSingleDefaultMethods from "../../../shared/single-default-methods.mjs";

export default async function validateLibrarySourcePolicy(files, inventory, packageJson, root) {
  return [
    ...(await validateLibraryInternalExportBarrels(files, inventory.readText, packageJson, root)),
    ...(await validateSingleDefaultMethods(files, inventory.readText, packageJson, root, {
      library: true,
    })),
  ];
}
