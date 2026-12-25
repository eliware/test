export default function readDirectoryWithRefresh({
  key,
  previous,
  forceRefresh,
  reads,
  readAgain,
  read,
  onChanged,
}) {
  if (previous?.pending) {
    if (!forceRefresh) return previous.promise;
    return previous.promise.then(
      () => readAgain(key, true),
      () => readAgain(key, true),
    );
  }
  const current = { pending: true };
  current.promise = Promise.resolve()
    .then(read)
    .then((result) => {
      current.version = result.version;
      current.entries = result.entries;
      current.pending = false;
      if (result.changed) onChanged();
      return current.entries;
    })
    .catch((error) => {
      if (previous) reads.set(key, previous);
      else reads.delete(key);
      throw error;
    });
  reads.set(key, current);
  return current.promise;
}
