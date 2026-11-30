import assertDocumentationFileLimit from "../../../validate/documentation-traversal-limits.mjs";
import shouldSkipDocumentationPath from "./path-policy/should-skip-documentation-path.mjs";
import isSelectedDocumentationTraversalFile from "./track-traversal-files/is-selected-file.mjs";
export default function createDocumentationTraversalFileTracker({
  prefix,
  predicate,
  maxFiles,
  includeGenerated,
}) {
  const selectedPaths = new Set();
  let traversalObserved = false;
  let visitedFiles = 0;
  return {
    onFile(path) {
      traversalObserved = true;
      if (shouldSkipDocumentationPath(path, includeGenerated)) return;
      visitedFiles += 1;
      assertDocumentationFileLimit(visitedFiles, maxFiles);
      if (!isSelectedDocumentationTraversalFile(path, prefix, predicate)) return;
      selectedPaths.add(path);
      assertDocumentationFileLimit(selectedPaths.size, maxFiles);
    },
    get traversalObserved() {
      return traversalObserved;
    },
    get visitedFiles() {
      return visitedFiles;
    },
    hasSelectedPath(path) {
      return selectedPaths.has(path);
    },
  };
}
