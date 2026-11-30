import findMarkdownFiles from "../../find-markdown-files.mjs";

export default function discoverMarkdownFiles(root, context) {
  return (
    context.repositoryInventory?.documentationFiles?.({
      directory: root,
      predicate: (name) => name.toLowerCase().endsWith(".md"),
    }) ?? findMarkdownFiles(root)
  );
}
