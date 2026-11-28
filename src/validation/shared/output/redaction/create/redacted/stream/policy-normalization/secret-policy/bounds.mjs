import normalizeSecretValues from "./values.mjs";
import resolveSecretLimits from "./limits.mjs";
export default function normalizeRedactedStreamSecretBounds(
  secrets,
  outputLimit,
  maxSearchWorkPerChunk,
  maxPendingLength,
) {
  const { values, maximumSecretLength } = normalizeSecretValues(secrets);
  const bounds = resolveSecretLimits(
    outputLimit,
    maximumSecretLength,
    maxSearchWorkPerChunk,
    maxPendingLength,
  );
  return {
    values,
    maximumSecretLength,
    bounds,
  };
}
