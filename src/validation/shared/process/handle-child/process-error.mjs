import normalizeChildProcessErrorDiagnostic from "./normalize-error-diagnostic.mjs";
export default function createChildProcessErrorHandler({
  isSettled,
  markSettled,
  getTimeout,
  getTermination,
  output,
  outputLimit,
  reject,
}) {
  return (error) => {
    if (isSettled()) return;
    markSettled();
    try {
      getTimeout()?.stop();
    } catch {}
    try {
      getTermination()?.cancel();
    } catch {}
    const diagnostic = normalizeChildProcessErrorDiagnostic(error, output, outputLimit);
    reject(new Error(diagnostic || "Child process could not be started."));
  };
}
