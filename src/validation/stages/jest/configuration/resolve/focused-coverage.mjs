import { access, lstat } from "node:fs/promises";
import { extname, join } from "node:path";
import mapFocusedSourceExtension from "../map-focused-source-extension.mjs";
export default async function resolveFocusedCoverage(root, focusedPaths) {
  const paths = Array.isArray(focusedPaths) ? focusedPaths : focusedPaths ? [focusedPaths] : [];
  if (paths.length === 0) return [];
  const coveragePaths = [];
  for (const focusedPath of paths) coveragePaths.push(await resolveSource(root, focusedPath));
  const selectedSources = [...new Set(coveragePaths.filter(Boolean))];
  if (selectedSources.length === 0) return [];
  const threshold = Object.fromEntries(
    selectedSources.map((path) => [
      `./${path}`,
      {
        branches: 100,
        functions: 100,
        lines: 100,
        statements: 100,
      },
    ]),
  );
  return [
    ...selectedSources.flatMap((path) => ["--collectCoverageFrom", path]),
    "--coverageThreshold",
    JSON.stringify(threshold),
  ];
}
async function resolveSource(root, focusedPath) {
  const normalized = focusedPath.replaceAll("\\", "/").replace(/^\.\//, "");
  const marker = normalized.match(/^tests?\/(.*)$/i);
  if (!marker || !/\.(?:test|spec)\.[^.]+$/i.test(marker[1])) return null;
  const sourceBase = marker[1].replace(/\.(?:test|spec)(?=\.[^.]+$)/i, "");
  const extension = extname(sourceBase);
  const sourceRelative = `src/${sourceBase.slice(0, -extension.length)}${mapFocusedSourceExtension(extension)}`;
  try {
    let sourcePath = root;
    const parts = sourceRelative.split("/");
    for (const [index, part] of parts.entries()) {
      if (part === "..") throw new Error("Invalid source path.");
      sourcePath = join(sourcePath, part);
      const info = await lstat(sourcePath);
      if (index === parts.length - 1 ? !info.isFile() : !info.isDirectory())
        throw new Error("Invalid source type.");
    }
    await access(sourcePath);
    return sourceRelative.replaceAll("\\", "/");
  } catch {
    throw new Error(`Focused test has no mirrored source file: ${sourceRelative}.`);
  }
}
