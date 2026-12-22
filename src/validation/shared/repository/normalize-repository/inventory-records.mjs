import { posix } from "node:path";
export default function normalizeRepositoryInventoryRecords(root, records) {
  const repositoryRoot = posix.resolve(root);
  return records.flatMap((record) => {
    if (!record || typeof record.path !== "string") return [];
    if (/^(?:[A-Za-z]:[\\/]|\\\\)/u.test(record.path)) return [];
    const path = posix.relative(repositoryRoot, posix.resolve(repositoryRoot, record.path));
    if (path === ".." || path.startsWith("../") || path.includes(":")) return [];
    return [{ ...record, path }];
  });
}
