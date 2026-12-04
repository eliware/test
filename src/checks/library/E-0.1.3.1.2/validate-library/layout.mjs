import validateSharedTestLayout from "../../../shared/layout/validate-test-layout.mjs";
import validateLibrarySourcePlacement from "./source-placement.mjs";
export default async function validateLibraryLayout(context) {
  const inventory = context.repositoryInventory;
  if (!inventory) return ["Repository inventory is required for library layout checks."];
  const files = await inventory.files("all");
  const read = inventory.readText;
  const root = context.root ?? process.cwd();
  const errors = validateLibrarySourcePlacement(files);
  errors.push(...(await validateSharedTestLayout(files, read, root)));
  return errors;
}
