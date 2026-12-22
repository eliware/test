import { isAbsolute, resolve } from "node:path";
export default function resolveRepositoryRoot(root) {
  if (typeof root !== "string" || !root.trim())
    throw new TypeError("Repository inventory root must be a non-empty path string.");
  if (/^(?:[A-Za-z]:[\\/]|\\\\)/u.test(root))
    throw new Error("Repository inventory roots must use Linux paths.");
  return isAbsolute(root) ? root : resolve(root);
}
