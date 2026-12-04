import { readFile, readdir, stat as statPath } from "node:fs/promises";
import findRepositoryEntries from "../find-repository-files.mjs";
import resolveRepositoryRoot from "./resolve-root.mjs";
import createRepositoryDiscovery from "./inventory/discovery.mjs";
import createRepositoryInventoryCapabilities from "./inventory/capabilities.mjs";
import createRepositoryContentCache from "./inventory/content.mjs";
export default function createRepositoryInventory(
  root,
  options = {},
  currentPlatform = process.platform,
) {
  root = resolveRepositoryRoot(root, currentPlatform);
  const {
    focusedScope = null,
    findEntries = findRepositoryEntries,
    expandedDirectories = [],
    includeTestResults = false,
    includeTestResultsUnder = [],
    read = readFile,
    readDirectory = readdir,
    statDirectory = statPath,
    parseSource,
  } = options;
  const discovery = createRepositoryDiscovery({
    root,
    findEntries,
    readDirectory,
    statDirectory,
    expandedDirectories,
    includeTestResults,
    includeTestResultsUnder,
  });
  const capabilities = createRepositoryInventoryCapabilities({
    root,
    discovery,
    focusedScope,
    statDirectory,
  });
  const content = createRepositoryContentCache(root, read, parseSource);
  return Object.freeze({
    root,
    focusedScope,
    entries: discovery.entries,
    entriesUnder: discovery.entriesUnder,
    ...capabilities,
    ...content,
  });
}
