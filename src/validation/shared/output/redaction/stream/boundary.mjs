export default function adjustRedactedStreamBoundary(matchEnds, boundary, pendingChunks, pending) {
  boundary = avoidSplitSurrogate(boundary, pendingChunks, pending);
  let crossed = false;
  const starts = Object.keys(matchEnds ?? []);
  for (let index = starts.length - 1; index >= 0; index -= 1) {
    const start = Number(starts[index]);
    if (start < boundary && matchEnds[start] > boundary) {
      boundary = avoidSplitSurrogate(start, pendingChunks, pending);
      crossed = true;
    }
  }
  if (crossed) matchEnds.length = boundary + 1;
  return boundary;
}
function avoidSplitSurrogate(boundary, pendingChunks, pending) {
  const length = pendingChunks ? pendingChunks.length : pending.length;
  const { previous, next } = pendingChunks
    ? pendingChunks.codeUnitsAtBoundary(boundary)
    : {
        previous: pending.charCodeAt(boundary - 1),
        next: pending.charCodeAt(boundary),
      };
  if (
    boundary > 0 &&
    boundary < length &&
    previous >= 0xd800 &&
    previous <= 0xdbff &&
    next >= 0xdc00 &&
    next <= 0xdfff
  )
    return boundary - 1;
  if (boundary === length && previous >= 0xd800 && previous <= 0xdbff) return boundary - 1;
  return boundary;
}
