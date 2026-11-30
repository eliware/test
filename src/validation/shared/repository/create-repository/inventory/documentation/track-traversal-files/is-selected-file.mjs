import { basename } from "node:path";
import matchesDocumentationFilename from "../../../../match-documentation-filename.mjs";

export default function isSelectedDocumentationTraversalFile(path, prefix, predicate) {
  if (!path.startsWith(prefix)) return false;
  return matchesDocumentationFilename(predicate, basename(path.slice(prefix.length)));
}
