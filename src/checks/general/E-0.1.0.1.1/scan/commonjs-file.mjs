import scanSourceFile from "./source-file.mjs";
const moduleFile = /\.(?:mjs|js|jsx|cjs|ts|tsx|cts|mts|mjsx|cjsx)$/iu;
const commonJsExtension = /\.(?:cjs|cts)$/iu;
export default async function scanCommonJsFile(root, file, parseAst, read) {
  if (!moduleFile.test(file)) return [];
  if (commonJsExtension.test(file)) return [`${file}: CommonJS module extension`];
  return scanSourceFile(root, file, parseAst, read);
}
