import { posix, win32 } from "node:path";

export default function resolveRepositoryRoot(root, currentPlatform = process.platform) {
  if (typeof root !== "string" || !root.trim())
    throw new TypeError("Repository inventory root must be a non-empty path string.");
  const windowsRoot = /^(?:[A-Za-z]:[\\/]|\\\\)/u.test(root);
  if (windowsRoot && currentPlatform !== "win32")
    throw new Error("Windows repository inventory roots require a Windows host.");
  const paths = currentPlatform === "win32" ? win32 : posix;
  return paths.isAbsolute(root) ? root : paths.resolve(root);
}
