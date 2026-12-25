import { readFile } from "node:fs/promises";
import { join } from "node:path";
import scanCommonJsSourceModule from "./parse-source-module.mjs";

export default async function scanSourceFile(root, file, parseAst, read = readFile) {
  return scanCommonJsSourceModule({
    root,
    file,
    parseAst,
    readSource: async (path, repositoryRoot) => read(join(repositoryRoot, path), "utf8"),
  });
}
