import redactChildProcessDiagnostic from "../create/child/redact-diagnostic.mjs";

export default function normalizeChildProcessErrorDiagnostic(error, output, outputLimit) {
  const message = error instanceof Error ? error.message : String(error);
  const redactor = { redactComplete: (text) => output.redactComplete(text) };
  return redactChildProcessDiagnostic(message, redactor, outputLimit ?? Number.MAX_SAFE_INTEGER);
}
