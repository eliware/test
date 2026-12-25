export default function getPackProcessDiagnostic(result) {
  if (result.code === 0) return null;
  const detail = [result.stdout, result.stderr].filter(Boolean).join("\n").trim();
  return detail ? `npm pack failed: ${detail}` : "npm pack failed without diagnostics.";
}
