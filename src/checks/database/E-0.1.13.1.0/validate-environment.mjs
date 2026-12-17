import { join } from "node:path";
import classifyConnectionKey from "./connection-key.mjs";
import collectDatabaseSourceKeys from "./source-keys.mjs";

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
  const example = new Map();
  if (files.includes(".env.example")) {
    try {
      const text = await inventory.readText(join(root, ".env.example"));
      for (const line of text.split(/\r?\n/u)) {
        const match = /^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=(.*)$/u.exec(line);
        if (match) {
          const key = match[1];
          if (example.has(key) && classifyConnectionKey(key))
            errors.push(`.env.example declares database setting ${key} more than once.`);
          example.set(key, match[2].trim());
        }
      }
    } catch {
      errors.push(".env.example could not be inspected for database settings.");
    }
  }
  for (const [key, value] of example) {
    if (classifyConnectionKey(key) === "alternate")
      errors.push(`.env.example declares noncanonical database setting ${key}.`);
    if (/^["']?(?:mysql|mariadb|postgres(?:ql)?|mssql|sqlserver):\/\//iu.test(value))
      errors.push(`.env.example must not contain a database URL for ${key}.`);
    if (["MYSQL_USER", "MYSQL_PASSWORD"].includes(key) && !/^(?:["']{2})?(?:\s*#.*)?$/u.test(value))
      errors.push(`.env.example must leave ${key} empty.`);
  }
  for (const key of referenced)
    if (classifyConnectionKey(key) === "canonical" && !example.has(key))
      errors.push(`.env.example must declare ${key}.`);
  return errors;
}
