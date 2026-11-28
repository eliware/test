export default function createContentBudget(fileReads, maxBytes) {
  let cachedBytes = 0;
  return {
    cache(key, current, previous) {
      const size = current.content.byteLength;
      if (size > maxBytes) {
        cachedBytes -= previous?.content?.byteLength ?? 0;
        fileReads.delete(key);
        return;
      }
      cachedBytes += size - (previous?.content?.byteLength ?? 0);
      for (const [path, entry] of fileReads) {
        if (cachedBytes <= maxBytes) break;
        if (entry.pending) continue;
        fileReads.delete(path);
        cachedBytes -= entry.content.byteLength;
      }
    },
  };
}
