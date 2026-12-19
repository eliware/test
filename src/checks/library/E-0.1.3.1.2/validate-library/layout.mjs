import validateLibrarySourcePlacement from "./source-placement.mjs";
export default async function validateLibraryLayout(context) {
  const inventory = context.repositoryInventory;
  if (!inventory) return ["Repository inventory is required for library layout checks."];
  const files = await inventory.files("all");
  return validateLibrarySourcePlacement(files);
}
