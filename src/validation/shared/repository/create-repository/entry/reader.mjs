import normalizeRepositoryInventoryRecords from "../../normalize-repository/inventory-records.mjs";
import refreshRepositoryEntries from "./refresh-entries.mjs";
export default function createRepositoryEntryReader({
  root,
  findEntries,
  readDirectoryCached,
  expandedDirectories,
  includeTestResults,
  includeTestResultsUnder,
}) {
  const subtreeEntries = new Map();
  let entriesPromise;
  let freshnessPromise;
  let snapshotRevision;
  function discover() {
    subtreeEntries.clear();
    const pending = Promise.resolve(
      findEntries(root, readDirectoryCached, {
        includeTestResults,
        includeTestResultsUnder,
        expandedDirectories,
      }),
    ).then((records) => {
      snapshotRevision = readDirectoryCached.getRevision();
      return normalizeRepositoryInventoryRecords(root, records);
    });
    const discovery = pending.catch((error) => {
      entriesPromise = undefined;
      throw error;
    });
    entriesPromise = discovery;
    return discovery;
  }
  async function refreshIfChanged(snapshot) {
    return refreshRepositoryEntries({
      snapshot,
      readDirectoryCached,
      snapshotRevision,
      rediscover: discover,
      markStale: () => {
        entriesPromise = undefined;
      },
    });
  }
  function entries() {
    if (!entriesPromise) return discover();
    if (!freshnessPromise) {
      freshnessPromise = refreshIfChanged(entriesPromise).finally(() => {
        freshnessPromise = undefined;
      });
    }
    return freshnessPromise;
  }
  return {
    entries,
    subtreeEntries,
    hasFullDiscovery: () => Boolean(entriesPromise),
  };
}
