import { stat as statPath } from "node:fs/promises";
import readCachedFileContent from "../read-cache.mjs";
import createContentBudget from "./budget.mjs";
import inventoryPath from "../../../repository-inventory/paths.mjs";
const MAX_CACHED_FILE_BYTES = 8 * 1024 * 1024;
export default function createRepositoryFileContentCache(
  root,
  read,
  stat = statPath,
  maxCachedFileBytes = MAX_CACHED_FILE_BYTES,
) {
  const fileReads = new Map();
  const budget = createContentBudget(fileReads, maxCachedFileBytes);
  function readBytes(filePath) {
    const key = inventoryPath(root, filePath);
    const previous = fileReads.get(key);
    if (previous?.pending) return previous.promise;
    if (previous) {
      fileReads.delete(key);
      fileReads.set(key, previous);
    }
    const current = {
      pending: true,
    };
    current.promise = Promise.resolve()
      .then(async () => {
        const stable = await readCachedFileContent(key, previous, read, stat);
        current.content = stable.content;
        current.version = stable.version;
        current.pending = false;
        if (stable.content === previous?.content) return current.content;
        budget.cache(key, current, previous);
        return current.content;
      })
      .catch((error) => {
        if (previous) fileReads.set(key, previous);
        else fileReads.delete(key);
        throw error;
      });
    fileReads.set(key, current);
    return current.promise;
  }
  function readText(filePath) {
    return readBytes(filePath).then((content) => content.toString("utf8"));
  }
  return {
    readText,
    readBytes,
  };
}
