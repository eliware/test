import { createConnection } from "mysql2/promise";
import readDatabaseConfig from "./read-database-config.mjs";

export default async function loadRepositoryRecord(
  root,
  packageJson,
  { readConfig = readDatabaseConfig, connect = createConnection } = {},
) {
  if (process.env.GITHUB_ACTIONS === "true") return { available: false, record: null, error: null };
  const match = /^@eliware\/([^/]+)$/u.exec(packageJson?.name ?? "");
  if (!match) return { available: true, record: null, error: null };
  const unavailable = { available: false, record: null, error: null };
  let connection;
  let rows;
  try {
    const config = await readConfig();
    if (!config) return unavailable;
    connection = await connect(config);
    await connection.query("SET time_zone = '+00:00'");
    [rows] = await connection.execute(recordQuery(), [`eliware/${match[1]}`]);
  } catch {
    return unavailable;
  } finally {
    try {
      await connection?.end();
    } catch {
      // Cleanup must not expose connection details or replace the lookup result.
    }
  }
  try {
    if (!Array.isArray(rows) || rows.length > 1) throw new TypeError("Invalid row count.");
    if (!rows.length) return { available: true, record: null, error: null };
    const value = rows[0]?.record;
    const record = typeof value === "string" ? JSON.parse(value) : value;
    if (!isRepositoryRecord(record)) throw new TypeError("The SQL result has an invalid shape.");
    return { available: true, record, error: null };
  } catch (error) {
    return {
      available: true,
      record: null,
      error: `SQL repository lookup returned invalid JSON: ${error.message}`,
    };
  }
}

function isRepositoryRecord(record) {
  return (
    record !== null &&
    typeof record === "object" &&
    typeof record.id === "string" &&
    typeof record.repository === "string" &&
    typeof record.description === "string" &&
    Array.isArray(record.keywords) &&
    Array.isArray(record.profiles) &&
    Array.isArray(record.exemptions)
  );
}

function recordQuery() {
  return `SELECT JSON_OBJECT(
  'id', CONCAT('E-', r.id),
  'repository', r.repository,
  'visibility', r.visibility,
  'description', r.description,
  'keywords', COALESCE((SELECT JSON_ARRAYAGG(k.keyword) FROM keywords k WHERE k.repository_id = r.id), JSON_ARRAY()),
  'profiles', COALESCE((SELECT JSON_ARRAYAGG(rp.profile) FROM repository_profiles rp WHERE rp.repository_id = r.id), JSON_ARRAY()),
  'exemptions', COALESCE((SELECT JSON_ARRAYAGG(
    JSON_MERGE_PATCH(
      JSON_OBJECT(
        'ruleId', e.rule_id,
        'reason', e.reason,
        'approver', e.approver,
        'approvalTimestamp', DATE_FORMAT(e.created_at, '%Y-%m-%dT%H:%i:%sZ'),
        'expiry', IF(e.expires_at IS NULL, NULL, DATE_FORMAT(e.expires_at, '%Y-%m-%d'))
      ),
      IF(EXISTS(SELECT 1 FROM exemption_paths ep WHERE ep.exemption_id = e.id),
        JSON_OBJECT('paths', (SELECT JSON_ARRAYAGG(ep.path) FROM exemption_paths ep WHERE ep.exemption_id = e.id)),
        JSON_OBJECT()
      ),
      IF(e.rule_id = 'stage:audit' OR EXISTS(SELECT 1 FROM exemption_advisories ea WHERE ea.exemption_id = e.id),
        JSON_OBJECT('advisories', COALESCE((SELECT JSON_ARRAYAGG(ea.advisory_id) FROM exemption_advisories ea WHERE ea.exemption_id = e.id), JSON_ARRAY())),
        JSON_OBJECT()
      )
    )
  ) FROM exemptions e WHERE e.repository_id = r.id), JSON_ARRAY())
) AS record FROM repositories r WHERE r.repository = ?`;
}
