import { stat as statPath } from "node:fs/promises";
import inventoryPath from "../../../repository-inventory/paths.mjs";
import readDirectoryVersion from "./cache/version.mjs";
import readDirectoryWithRefresh from "./cache/refresh.mjs";
export default function createRepositoryDirectoryReadCache(root, readDirectory, stat = statPath) {
  const reads = new Map();
  let revision = 0;
  function readDirectoryCached(directoryPath, forceRefresh = false) {
    const key = inventoryPath(root, directoryPath);
    const previous = reads.get(key);
    return readDirectoryWithRefresh({
      key,
      previous,
      forceRefresh,
      reads,
      readAgain: readDirectoryCached,
      read: () => readDirectoryVersion(key, previous, forceRefresh, stat, readDirectory),
      onChanged: () => {
        revision += 1;
      },
    });
  }
  readDirectoryCached.getRevision = () => revision;
  readDirectoryCached.getTrackedDirectories = () => [...reads.keys()];
  readDirectoryCached.forget = (directoryPath) => {
    if (reads.delete(inventoryPath(root, directoryPath))) revision += 1;
  };
  return readDirectoryCached;
}
