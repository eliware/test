import { createConnection } from "mysql2/promise";
import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import readDatabaseConfig from "./E-0.1.0.1.0/read-database-config.mjs";
import checkMarkdownNames from "./E-0.1.0.1.19/check-markdown-names.mjs";
import removeMarkdownCode from "./E-0.1.0.1.4/extract-markdown/remove/markdown-code.mjs";

export const ruleId = "E-0.1.0.1.19";

export default async function run(context = {}, dependencies = {}) {
  const inventory = context.repositoryInventory;
  if (!inventory?.files || !inventory?.readText)
    return fail(ruleId, "Repository Markdown files could not be inspected.");
  const projectNames = await loadProjectNames(context.packageJson, dependencies);
  try {
    const files = (await inventory.files("repository"))
      .filter((file) => file.toLowerCase().endsWith(".md"))
      .sort();
    const failures = [];
    for (const file of files) {
      const content = removeMarkdownCode(await inventory.readText(file));
      failures.push(
        ...checkMarkdownNames(file, content, projectNames, context.packageJson?.description),
      );
    }
    failures.sort((left, right) => lineNumber(left) - lineNumber(right));
    return failures.length ? fail(ruleId, failures.join("\n")) : pass(ruleId);
  } catch (error) {
    return fail(ruleId, `Repository Markdown files could not be inspected: ${error.message}`);
  }
}

async function loadProjectNames(packageJson, dependencies) {
  const packageName = typeof packageJson?.name === "string" ? packageJson.name : "";
  const currentName = packageName.split("/").at(-1).toLowerCase();
  const projects = new Set(currentName ? [currentName] : []);
  const readConfig = dependencies.readConfig ?? readDatabaseConfig;
  const connect = dependencies.connect ?? createConnection;
  let connection;
  try {
    const config = await readConfig();
    if (!config) return projects;
    connection = await connect(config);
    const [rows] = await connection.execute(
      "SELECT repository FROM repositories WHERE archived_at IS NULL",
    );
    if (!Array.isArray(rows) || rows.some((row) => typeof row?.repository !== "string"))
      return new Set(currentName ? [currentName] : []);
    for (const row of rows) {
      const match = /^eliware\/([^/]+)$/u.exec(row.repository);
      if (match) projects.add(match[1].toLowerCase());
    }
  } catch {
    return new Set(currentName ? [currentName] : []);
  } finally {
    try {
      await connection?.end();
    } catch {
      // Ignore cleanup failures and keep the safe fallback names.
    }
  }
  return new Set([...projects].sort());
}

function lineNumber(failure) {
  return Number(/:(\d+):/u.exec(failure)?.[1]);
}
