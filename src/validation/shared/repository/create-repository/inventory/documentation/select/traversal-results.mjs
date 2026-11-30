import { basename } from "node:path";
import matchesDocumentationFilename from "../../../../match-documentation-filename.mjs";
import assertDocumentationFileLimit from "../../../../validate/documentation-traversal-limits.mjs";
import validateDocumentationTraversalLimits from "../../../../validate/documentation-traversal-limits/validate-documentation-traversal-limits.mjs";
import { generatedDocumentationPath } from "../path-policy.mjs";
import assertDocumentationTraversalDirectoryExists from "./traversal-results/assert-directory-exists.mjs";
import shouldSkipDocumentationPath from "../path-policy/should-skip-documentation-path.mjs";

export default function selectDocumentationTraversalResults({
  records,
  base,
  prefix,
  predicate,
  maxDepth,
  maxFiles,
  includeGenerated,
  directory,
  tracker,
}) {
  assertDocumentationTraversalDirectoryExists(records, base, directory, includeGenerated);
  validateDocumentationTraversalLimits(records, {
    base,
    prefix,
    maxDepth,
    maxFiles,
    fileCount: tracker.traversalObserved ? tracker.visitedFiles : 0,
    includeGenerated,
    generatedPath: generatedDocumentationPath,
  });
  const result = [];
  for (const record of records) {
    if (
      record.type !== "file" ||
      !record.path.startsWith(prefix) ||
      shouldSkipDocumentationPath(record.path, includeGenerated)
    )
      continue;
    const file = record.path.slice(prefix.length);
    if (
      tracker.traversalObserved
        ? !tracker.hasSelectedPath(record.path)
        : !matchesDocumentationFilename(predicate, basename(record.path.slice(prefix.length)))
    )
      continue;
    result.push(file);
    assertDocumentationFileLimit(result.length, maxFiles);
  }
  return result;
}
