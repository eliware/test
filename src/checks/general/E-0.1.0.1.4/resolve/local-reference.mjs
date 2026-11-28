import { dirname, join, resolve } from "node:path";
import isPathOutsideRoot from "./local-reference/is-path-outside-root.mjs";
export default function resolveLocalMarkdownReference(root, file, reference) {
  const [pathname, fragment] = splitReference(reference);
  const target = pathname ? resolve(dirname(join(root, file)), pathname) : resolve(root, file);
  return {
    target,
    fragment,
    escapesRoot: isPathOutsideRoot(root, target),
  };
}
function splitReference(value) {
  const [path, ...fragment] = value.split("#");
  return [path.split("?")[0], fragment.join("#")];
}
