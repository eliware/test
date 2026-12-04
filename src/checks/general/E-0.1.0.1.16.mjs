import { readdir } from "node:fs/promises";
import { join } from "node:path";
import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import findIgnoredRepositoryPaths from "../../validation/shared/repository/find-repository-files/find/ignored-repository-paths.mjs";
import isIgnoredRepositoryPath from "../../validation/shared/repository/repository-inventory/path-filters/is/ignored-repository-path.mjs";

const builtInIgnoredPathParts = new Set([".git", "node_modules"]);
export const ruleId = "E-0.1.0.1.16";

export default async function run(context = {}, dependencies = {}) {
  const root = context.root ?? process.cwd();
  const readDirectory = context.readDirectory ?? dependencies.readDirectory ?? readdir;
  const findIgnoredPaths =
    context.findIgnoredRepositoryPaths ??
    dependencies.findIgnoredRepositoryPaths ??
    findIgnoredRepositoryPaths;
  const ignoredPaths =
    context.ignoredPaths ?? dependencies.ignoredPaths ?? (await findIgnoredPaths(root));
  const isIgnoredPath =
    context.isIgnoredRepositoryPath ??
    dependencies.isIgnoredRepositoryPath ??
    isIgnoredRepositoryPath;
  const errors = [];

  async function inspect(directory, relativeDirectory = "") {
    let entries;
    try {
      entries = await readDirectory(directory, { withFileTypes: true });
    } catch (error) {
      errors.push(
        `Directory could not be inspected at ${relativeDirectory || "."}: ${error.message}.`,
      );
      return;
    }
    let hasEntries = false;
    for (const entry of entries.toSorted((left, right) => left.name.localeCompare(right.name))) {
      const entryPath = [relativeDirectory, entry.name].filter(Boolean).join("/");
      if (
        entryPath.split("/").some((part) => builtInIgnoredPathParts.has(part)) ||
        isIgnoredPath(entryPath, ignoredPaths)
      )
        continue;
      hasEntries = true;
      if (entry.isDirectory()) await inspect(join(directory, entry.name), entryPath);
    }
    if (!hasEntries && relativeDirectory) errors.push(`Empty directory: ${relativeDirectory}.`);
  }

  await inspect(root);
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
