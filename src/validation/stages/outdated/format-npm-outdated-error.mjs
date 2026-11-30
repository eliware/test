import collectRedactionSecrets from "../../shared/output/redaction/collect-redaction-secrets.mjs";
import redactProcessOutput from "../../shared/output/redaction/redact/process-output.mjs";

export default function formatNpmOutdatedError(type, output, env) {
  const detail = redactProcessOutput(output.stderr, collectRedactionSecrets(env)).trim();
  if (type === "process") return detail || `npm outdated failed with code ${output.code}.`;
  return detail
    ? `npm outdated returned invalid JSON: ${detail}`
    : "npm outdated returned invalid JSON.";
}
