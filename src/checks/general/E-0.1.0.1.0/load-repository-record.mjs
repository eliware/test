import execute from "../../../validation/shared/process/execute-child-process.mjs";

export default async function loadRepositoryRecord(root, packageJson, { run = execute } = {}) {
  const match = /^@eliware\/([^/]+)$/u.exec(packageJson?.name ?? "");
  if (!match) return { available: true, record: null, error: null };
  const repository = `eliware/${match[1]}`;
  const repositoryHex = Buffer.from(repository, "utf8").toString("hex");
  const query = `SET time_zone = '+00:00'; ${recordQuery(repositoryHex)}`;
  let result;
  try {
    result = await run(
      "mysql",
      ["--batch", "--raw", "--skip-column-names", "-D", "repo_map", "-e", query],
      {
        cwd: root,
        maxOutputLength: 1_000_000,
      },
    );
  } catch (error) {
    if (error.code === "ENOENT") return { available: false, record: null, error: null };
    return {
      available: true,
      record: null,
      error: `SQL repository lookup failed: ${error.message}`,
    };
  }
  if (result.code !== 0 && isUnavailableConnection(result.stderr))
    return { available: false, record: null, error: null };
  if (result.code !== 0)
    return {
      available: true,
      record: null,
      error: `SQL repository lookup failed with exit code ${result.code}: ${result.stderr.trim()}`,
    };
  const output = result.stdout.trim();
  if (!output) return { available: true, record: null, error: null };
  try {
    const record = JSON.parse(output);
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

function isUnavailableConnection(stderr) {
  return /^ERROR\s+200[23]\s+\([^)]+\):\s+(?:can't|cannot) connect to (?:local )?mysql server\b/imu.test(
    stderr,
  );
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

function recordQuery(repositoryHex) {
  return `SELECT JSON_OBJECT(
  'id', CONCAT('E-', r.id),
  'repository', r.repository,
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
) FROM repositories r WHERE r.repository = CONVERT(X'${repositoryHex}' USING utf8mb4);`;
}
