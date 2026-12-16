export default function hasDirectoryEntriesChanged(previous, current) {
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
