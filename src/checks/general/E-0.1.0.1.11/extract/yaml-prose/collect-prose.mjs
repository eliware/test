import isYamlDirectiveField from "./directive-fields.mjs";
import isYamlExamplePath from "./examples.mjs";
import isYamlProseField from "./prose-fields.mjs";
import collectYamlScalarBlocks from "./collect/scalars.mjs";
export default function collectYamlProse(source, root) {
  return collectYamlScalarBlocks(source, root, (node, path) => {
    if (isYamlExamplePath(path)) return;
    const field = path.at(-1);
    if (typeof node.value !== "string") return;
    const directive = isYamlDirectiveField(field, path);
    if (!directive && !isYamlProseField(field)) return;
    return directive ? "directive" : "prose";
  });
}
