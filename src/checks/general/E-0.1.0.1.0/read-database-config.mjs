import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseEnv } from "node:util";

export default async function readDatabaseConfig({ read = readFile, home = homedir() } = {}) {
  try {
    const settings = parseEnv(await read(join(home, ".test", ".env"), "utf8"));
    const host = settings.MYSQL_HOST;
    const user = settings.MYSQL_USER;
    const password = settings.MYSQL_PASSWORD;
    const database = settings.MYSQL_DATABASE;
    const port = settings.MYSQL_PORT === undefined ? 3306 : Number(settings.MYSQL_PORT);
    if (
      !host ||
      !user ||
      !password ||
      !database ||
      !Number.isInteger(port) ||
      port < 1 ||
      port > 65535
    )
      return null;
    const ssl = settings.MYSQL_SSL ? JSON.parse(settings.MYSQL_SSL) : undefined;
    if (ssl !== undefined && (!ssl || typeof ssl !== "object" || Array.isArray(ssl))) return null;
    return { host, user, password, database, port, ssl, connectTimeout: 3000 };
  } catch {
    return null;
  }
}
