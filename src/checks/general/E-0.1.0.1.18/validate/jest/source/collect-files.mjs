import { join } from "node:path";
import selectJestPolicyFiles from "./select-policy-files.mjs";
export default async function collectJestPolicyFiles(inventory, root) {
  let paths;
  try {
    paths = await inventory.files("all");
  } catch {
    return {
      errors: ["Jest source policy could not read the repository inventory."],
      files: [],
    };
  }
  const selectedPaths = selectJestPolicyFiles(paths);
  const files = [];
  const errors = [];
  for (const path of selectedPaths) {
    try {
      files.push({ path, content: await inventory.readText(join(root, path)) });
    } catch {
      errors.push(`${path} could not be read to check Jest source policy.`);
    }
  }
  return { errors, files, paths };
}
