import createMatchIntervalIndex from "../../../../search/create/match-interval-index.mjs";
export default function createIncrementalSearchWindow(values) {
  const matchIndex = createMatchIntervalIndex();
  const maximumSecretLength = values.reduce(
    (maximum, secret) => Math.max(maximum, secret.length),
    0,
  );
  let bufferStart = 0;
  let previousPending = "";
  let previousBoundary = 0;
  function appendedText(pending) {
    const retained = previousPending.slice(previousBoundary);
    if (!pending.startsWith(retained))
      return {
        text: "",
        suppressed: true,
      };
    return {
      text: pending.slice(retained.length),
      suppressed: false,
    };
  }
  function applyMatches(matches, pendingLength, includePendingMatches) {
    matchIndex.add(matches);
    const candidateBoundary = Math.max(0, pendingLength - maximumSecretLength);
    let boundary = candidateBoundary;
    const crossingStart = matchIndex.earliestCrossing(bufferStart + candidateBoundary);
    if (crossingStart !== null) {
      boundary = Math.max(0, Math.min(boundary, crossingStart - bufferStart));
      const earlierMatches = [...matchIndex.materializeEntries(bufferStart, boundary)];
      for (let index = earlierMatches.length - 1; index >= 0; index -= 1) {
        const [start, end] = earlierMatches[index];
        if (start < boundary && end > boundary) boundary = start;
      }
    }
    const matchEnds = includePendingMatches
      ? matchIndex.materializeEntries(bufferStart, pendingLength)
      : matchIndex.materialize(bufferStart, boundary);
    matchIndex.discardThrough(bufferStart + boundary);
    bufferStart += boundary;
    return {
      boundary,
      matchEnds,
      suppressed: false,
    };
  }
  return {
    appendedText,
    applyMatches,
    get bufferStart() {
      return bufferStart;
    },
    rememberPending(pending, boundary) {
      previousPending = pending;
      previousBoundary = boundary;
    },
  };
}
