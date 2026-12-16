function lineOf(location) {
  return location?.start?.line ?? location?.line;
}
function statementGaps(statementMap, counts) {
  return Object.entries(statementMap ?? {})
    .filter(([id]) => counts?.[id] === 0)
    .map(([id, location]) => `statement ${id} at line ${lineOf(location) ?? "unknown"}`);
}
function uncoveredLines(statementMap, counts) {
  const lines = new Map();
  for (const [id, location] of Object.entries(statementMap ?? {})) {
    const line = lineOf(location);
    if (Number.isInteger(line)) lines.set(line, Math.max(lines.get(line) ?? 0, counts?.[id] ?? 0));
  }
  return [...lines].filter(([, count]) => count === 0).map(([line]) => line);
}
function branchGaps(branchMap, counts) {
  return Object.entries(branchMap ?? {}).flatMap(([id, branch]) =>
    (counts?.[id] ?? []).flatMap((count, path) =>
      count === 0
        ? [
            `line ${lineOf(branch.locations?.[path]) ?? branch.line}, ${branch.type} path ${path + 1}`,
          ]
        : [],
    ),
  );
}
function functionGaps(functionMap, counts) {
  return Object.entries(functionMap ?? {})
    .filter(([id]) => counts?.[id] === 0)
    .map(([, fn]) => `${fn.name || "anonymous"} at line ${lineOf(fn.loc) ?? fn.line}`);
}
export default function findCoverageGaps(data) {
  return {
    statements: statementGaps(data.statementMap, data.s),
    lines: uncoveredLines(data.statementMap, data.s),
    branches: branchGaps(data.branchMap, data.b),
    functions: functionGaps(data.fnMap, data.f),
  };
}
