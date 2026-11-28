import { sep, relative } from "node:path";
import escapesRepositoryRoot from "./escapes-repository-root.mjs";
function isPathOutsideRoot(root, target) {
  const relativeTarget = relative(root, target).split(sep).join("/");
  return escapesRepositoryRoot(relativeTarget);
}
export default isPathOutsideRoot;
