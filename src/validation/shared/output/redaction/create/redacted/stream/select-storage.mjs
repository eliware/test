import createPendingTextChunks from "../../pending-text-chunks.mjs";

export default function selectRedactedStreamStorage(
  findSafeBoundary,
  createChunks = createPendingTextChunks,
) {
  return typeof findSafeBoundary?.appendText === "function" ? createChunks() : null;
}
