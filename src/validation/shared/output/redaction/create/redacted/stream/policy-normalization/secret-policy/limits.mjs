import { MAX_SECRET_SEARCH_WORK_PER_CHUNK } from "../../bounds.mjs";
import resolveRedactedStreamBounds from "../../bounds.mjs";
import { DEFAULT_PENDING_LENGTH } from "../../bounds/pending-limit.mjs";

export default function resolveSecretLimits(
  outputLimit,
  maximumSecretLength,
  maxSearchWorkPerChunk = MAX_SECRET_SEARCH_WORK_PER_CHUNK,
  maxPendingLength = DEFAULT_PENDING_LENGTH,
) {
  return resolveRedactedStreamBounds(
    outputLimit,
    maxSearchWorkPerChunk,
    maxPendingLength,
    maximumSecretLength,
  );
}
