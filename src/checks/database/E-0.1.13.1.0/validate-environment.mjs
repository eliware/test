import { join } from "node:path";
import classifyConnectionKey from "./connection-key.mjs";
import collectDatabaseSourceKeys from "./source-keys.mjs";
import validateExampleFile from "./example-file.mjs";

export default async function validateDatabaseEnvironment(context = {}) {
  const inventory = context.repositoryInventory;
  if (!inventory) return ["Repository inventory is required for database environment checks."];
  const root = context.root ?? process.cwd();
  const files = await inventory.files("all");
  const errors = [];
  const referenced = new Set();
  for (const path of files.filter((file) => /^(?:src|bin|scripts)\/.*\.[cm]?js$/u.test(file))) {
    try {
      const source = await inventory.readText(join(root, path));
      for (const key of collectDatabaseSourceKeys(source)) {
        referenced.add(key);
        if (key === "database URL literal" || classifyConnectionKey(key) === "alternate")
          errors.push(`${path} uses noncanonical database setting ${key}.`);
      }
    } catch {
      errors.push(`${path} could not be inspected for database settings.`);
    }
  }
  const { example, errors: exampleErrors } = await validateExampleFile(files, root, inventory);
  errors.push(...exampleErrors);
  for (const key of referenced)
    if (classifyConnectionKey(key) === "canonical" && !example.has(key))
      errors.push(`.env.example must declare ${key}.`);
  return errors;
}
