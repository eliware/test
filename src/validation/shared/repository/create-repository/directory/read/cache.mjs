import { stat as statPath } from "node:fs/promises";
import inventoryPath from "../../../repository-inventory/paths.mjs";
import getRepositoryDirectoryVersion from "../../../get-repository-directory-version.mjs";
import hasDirectoryVersionChanged from "./version/has-directory-version-changed.mjs";
import isReusableDirectoryVersion from "./version.mjs";
export default function createRepositoryDirectoryReadCache(
  root,
  readDirectory,
  stat = statPath,
  platform = process.platform,
) {
  const reads = new Map();
  let revision = 0;
  function readDirectoryCached(directoryPath, forceRefresh = false) {
    const key = inventoryPath(root, directoryPath);
    const previous = reads.get(key);
    if (previous?.pending) {
      if (!forceRefresh) return previous.promise;
      return previous.promise.then(
        () => readDirectoryCached(key, true),
        () => readDirectoryCached(key, true),
      );
    }
    const current = {
      pending: true,
    };
    current.promise = Promise.resolve()
      .then(async () => {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          const currentVersion = getRepositoryDirectoryVersion(
            await stat(key, {
              bigint: true,
            }),
            platform,
          );
          if (
            attempt === 0 &&
            !forceRefresh &&
            isReusableDirectoryVersion(previous?.version, currentVersion)
          ) {
            current.version = currentVersion;
            current.entries = previous.entries;
            current.pending = false;
            return current.entries;
          }
          const entries = await readDirectory(key, {
            withFileTypes: true,
          });
          const afterReadVersion = getRepositoryDirectoryVersion(
            await stat(key, {
              bigint: true,
            }),
            platform,
          );
          if (hasDirectoryVersionChanged(currentVersion, afterReadVersion)) {
            if (attempt === 0) continue;
            throw new Error(`Directory changed while reading repository entries: ${key}.`);
          }
          if (previous && !hasDirectoryEntriesChanged(previous.entries, entries)) {
            current.version = afterReadVersion;
            current.entries = entries;
            current.pending = false;
            return current.entries;
          }
          if (previous) revision += 1;
          current.version = afterReadVersion;
          current.entries = entries;
          current.pending = false;
          return current.entries;
        }
      })
      .catch((error) => {
        if (previous) reads.set(key, previous);
        else reads.delete(key);
        throw error;
      });
    reads.set(key, current);
    return current.promise;
  }
  readDirectoryCached.getRevision = () => revision;
  readDirectoryCached.getTrackedDirectories = () => [...reads.keys()];
  readDirectoryCached.forget = (directoryPath) => {
    if (reads.delete(inventoryPath(root, directoryPath))) revision += 1;
  };
  return readDirectoryCached;
}

function hasDirectoryEntriesChanged(previous, current) {
  if (!previous || previous.length !== current.length) return true;
  for (let index = 0; index < previous.length; index += 1) {
    if (getDirectoryEntrySignature(previous[index]) !== getDirectoryEntrySignature(current[index]))
      return true;
  }
  return false;
}

function getDirectoryEntrySignature(entry) {
  if (typeof entry === "string") return entry;
  const typeMethods = [
    "isFile",
    "isDirectory",
    "isSymbolicLink",
    "isBlockDevice",
    "isCharacterDevice",
    "isFIFO",
    "isSocket",
  ];
  return JSON.stringify([
    entry?.name,
    ...typeMethods.map((method) =>
      typeof entry?.[method] === "function" ? entry[method]() : null,
    ),
  ]);
}
