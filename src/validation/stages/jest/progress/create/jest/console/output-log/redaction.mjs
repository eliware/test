import createRedactedTextStream from "../../../../../../../shared/output/redaction/create/redacted/text/stream.mjs";
import redactJestOutput from "../redact-output.mjs";

export default function createJestOutputRedaction(maxLength, redactionSecrets) {
  const streams =
    redactionSecrets === undefined
      ? null
      : {
          stdout: createRedactedTextStream(redactionSecrets, maxLength),
          stderr: createRedactedTextStream(redactionSecrets, maxLength),
        };
  return {
    streams,
    assess(output, captured, secrets) {
      return redactJestOutput(output, captured, secrets);
    },
  };
}
