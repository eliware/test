import visitYamlScalars from "../scalars.mjs";

export default function collectYamlScalarBlocks(source, root, selectKind) {
  const blocks = [];
  visitYamlScalars(root, (node, path) => {
    const kind = selectKind(node, path);
    if (!kind) return;
    const line = source.slice(0, node.range[0]).split(/\r\n|\n|\r/u).length;
    blocks.push({ text: node.value, line, kind });
  });
  return blocks;
}
