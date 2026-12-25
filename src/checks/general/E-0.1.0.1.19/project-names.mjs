import { createConnection } from "mysql2/promise";
import readDatabaseConfig from "../E-0.1.0.1.0/read-database-config.mjs";

export default async function loadProjectNames(packageJson, dependencies = {}) {
  const packageName = typeof packageJson?.name === "string" ? packageJson.name : "";
  const currentName = packageName.split("/").at(-1).toLowerCase();
  const fallback = new Set(currentName ? [currentName] : []);
  const readConfig = dependencies.readConfig ?? readDatabaseConfig;
  const connect = dependencies.connect ?? createConnection;
  let connection;
  try {
    const config = await readConfig();
    if (!config) return fallback;
    connection = await connect(config);
    const [rows] = await connection.execute(
      "SELECT repository FROM repositories WHERE archived_at IS NULL",
    );
    if (!Array.isArray(rows) || rows.some((row) => typeof row?.repository !== "string"))
      return fallback;
    const projects = new Set(fallback);
    for (const row of rows) {
      const match = /^eliware\/([^/]+)$/u.exec(row.repository);
      if (match) projects.add(match[1].toLowerCase());
    }
    return new Set([...projects].sort());
  } catch {
    return fallback;
  } finally {
    try {
      await connection?.end();
    } catch {
      // Ignore cleanup failures and keep the safe fallback names.
    }
  }
}
