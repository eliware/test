import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

export default async function assertSmokePathParents(targetRoot, path, inspect) {
  const root = resolve(targetRoot);
  const parent = resolve(dirname(path));
  const relativeParent = relative(root, parent);
  if (
    relativeParent === ".." ||
    relativeParent.startsWith(`..${sep}`) ||
    isAbsolute(relativeParent)
  )
    throw new Error(`Cannot safely restore a smoke path outside its target root: ${path}.`);
  let current = root;
  const paths = [root];
  for (const segment of relativeParent.split(sep).filter(Boolean)) {
    current = join(current, segment);
    paths.push(current);
  }
  for (const parentPath of paths) {
    let entry;
    try {
      entry = await inspect(parentPath);
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    if (entry.isSymbolicLink())
      throw new Error(`Cannot safely restore a smoke path through a link: ${parentPath}.`);
    if (!entry.isDirectory())
      throw new Error(`Cannot safely restore a smoke path through a non-directory: ${parentPath}.`);
  }
}
