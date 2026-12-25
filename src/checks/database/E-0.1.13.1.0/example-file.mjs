import { join } from "node:path";
import classifyConnectionKey from "./connection-key.mjs";

export default async function validateExampleFile(files, root, inventory) {
  const example = new Map();
  const errors = [];
  if (!files.includes(".env.example")) return { example, errors };
  try {
    const text = await inventory.readText(join(root, ".env.example"));
    for (const line of text.split(/\r?\n/u)) {
      const match = /^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=(.*)$/u.exec(line);
      if (!match) continue;
      const [key, rawValue] = match.slice(1);
      if (example.has(key) && classifyConnectionKey(key))
        errors.push(`.env.example declares database setting ${key} more than once.`);
      example.set(key, rawValue.trim());
    }
    for (const [key, value] of example) {
      if (classifyConnectionKey(key) === "alternate")
        errors.push(`.env.example declares noncanonical database setting ${key}.`);
      if (/^["']?(?:mysql|mariadb|postgres(?:ql)?|mssql|sqlserver):\/\//iu.test(value))
        errors.push(`.env.example must not contain a database URL for ${key}.`);
      if (
        ["MYSQL_USER", "MYSQL_PASSWORD"].includes(key) &&
        !/^(?:["']{2})?(?:\s*#.*)?$/u.test(value)
      )
        errors.push(`.env.example must leave ${key} empty.`);
    }
  } catch {
    errors.push(".env.example could not be inspected for database settings.");
  }
  return { example, errors };
}
