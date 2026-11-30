import { expect, test } from "@jest/globals";
import normalizeChildProcessErrorDiagnostic from "../../../../../src/validation/shared/process/handle-child/normalize-error-diagnostic.mjs";

test("normalizes Error and non-Error diagnostics before redaction", () => {
  const output = { redactComplete: (text) => text.replace("private", "[REDACTED]") };
  expect(normalizeChildProcessErrorDiagnostic(new Error("private failure"), output, 100)).toBe(
    "[REDACTED] failure",
  );
  expect(normalizeChildProcessErrorDiagnostic("launch failure", output, 100)).toBe(
    "launch failure",
  );
});
