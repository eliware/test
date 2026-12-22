import { posix } from "node:path";
import getRepositoryPathStyle from "./path-style.mjs";
export default function normalizeRepositoryRelativePath(path, root = process.cwd()) {
  if (typeof path !== "string" || path.length === 0) return "unknown";
  if (typeof root !== "string" || root.length === 0) return "[outside repository]";
  const pathStyle = getRepositoryPathStyle(root, path);
  if (!pathStyle) return "[outside repository]";
  const pathApi = posix;
  const normalizedRoot = pathApi.resolve(root);
  const normalizedPath = pathApi.resolve(normalizedRoot, path);
  const relativePath = pathApi.relative(normalizedRoot, normalizedPath);
  if (relativePath === ".." || relativePath.startsWith("../") || pathApi.isAbsolute(relativePath)) {
    return "[outside repository]";
  }
  return relativePath;
}
