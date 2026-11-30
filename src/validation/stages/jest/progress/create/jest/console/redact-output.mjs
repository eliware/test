import redactProcessOutput from "../../../../../../shared/output/redaction/redact/process-output.mjs";
import findJestOutputRedactionKinds from "./redaction-kinds.mjs";
import hasJestOutputRedaction from "./redact-output/has-redaction.mjs";
export default function redactJestOutput(output, captured, secrets) {
  const safeStreams = Object.fromEntries(
    Object.entries(output).map(([stream, chunks]) => {
      const source = chunks.join("");
      return [stream, redactProcessOutput(source, secrets)];
    }),
  );
  const safeCaptured = redactProcessOutput(captured, secrets);
  const redacted = hasJestOutputRedaction(output, captured, safeStreams, safeCaptured);
  return {
    captured,
    safeCaptured,
    redacted,
    redactionKinds: findJestOutputRedactionKinds(
      {
        stdout: [captured],
      },
      secrets,
    ),
  };
}
