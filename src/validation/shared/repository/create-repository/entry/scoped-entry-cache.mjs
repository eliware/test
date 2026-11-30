export default async function readScopedEntryCache(cache, key, discover) {
  if (!cache.has(key)) cache.set(key, discover());
  const pending = cache.get(key);
  try {
    return await pending;
  } finally {
    if (cache.get(key) === pending) cache.delete(key);
  }
}
