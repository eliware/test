import { dirname, join, resolve } from "node:path";
import isPathOutsideRoot from "./local-reference/is-path-outside-root.mjs";
export default function resolveLocalMarkdownReference(root, file, reference) {
  const [rawPathname, fragment] = splitReference(reference);
  const pathname = decodeReferencePath(rawPathname);
  const target = pathname ? resolve(dirname(join(root, file)), pathname) : resolve(root, file);
  return {
    target,
    fragment,
    escapesRoot: isPathOutsideRoot(root, target),
  };
}
function decodeReferencePath(pathname) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}
function splitReference(value) {
  const [path, ...fragment] = value.split("#");
  return [path.split("?")[0], fragment.join("#")];
}
