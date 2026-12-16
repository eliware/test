import findCoverageGaps from "./format-jest-coverage-failure/gaps.mjs";
import { readFile } from "node:fs/promises";
import { relative, join } from "node:path";
function formatFile(file, data, root) {
  const displayPath = root ? relative(root, file).replaceAll("\\", "/") || file : file;
  const { statements, lines, branches, functions } = findCoverageGaps(data);
  return [
    `${displayPath}:`,
    ...(statements.length ? [`  statements uncovered at: ${statements.join(", ")}`] : []),
    ...(lines.length ? [`  lines uncovered at: ${lines.sort((a, b) => a - b).join(", ")}`] : []),
    ...(branches.length ? [`  branches uncovered at: ${branches.join("; ")}`] : []),
    ...(functions.length ? [`  functions uncovered at: ${functions.join("; ")}`] : []),
  ];
}
export default async function formatJestCoverageFailure(result, root, read = readFile) {
  if (!result?.coverageDirectory)
    return "Coverage details unavailable: Jest did not keep its coverage directory.";
  let coverage;
  try {
    coverage = JSON.parse(
      await read(join(result.coverageDirectory, "coverage-final.json"), "utf8"),
    );
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return `Coverage details unavailable: could not read coverage-final.json (${detail}).`;
  }
  const files = Object.entries(coverage ?? {}).flatMap(([file, data]) => {
    const detail = formatFile(file, data ?? {}, root);
    return detail.length > 1 ? detail : [];
  });
  return files.length
    ? `Coverage gaps:\n${files.join("\n")}`
    : "Coverage details contain no uncovered entries.";
}
