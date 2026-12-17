import countExportedMethods from "./exported-method-counts.mjs";
import { join, posix } from "node:path";
import { parse } from "@babel/parser";
import isPureExportBarrel from "./is/pure-export-barrel.mjs";
export default async function validateSingleDefaultMethods(
  files,
  readText,
  packageJson,
  root,
  options = {},
) {
  const errors = [];
  for (const path of files.filter((file) => /^src\/.*\.mjs$/u.test(file))) {
    if (options.library && isLibraryMain(path, packageJson)) continue;
    let source;
    try {
      source = await readText(join(root, path));
    } catch {
      errors.push(`${path} could not be read to check its exported methods.`);
      continue;
    }
    if (isPureExportBarrel(source)) continue;
    let program;
    try {
      program = parse(source, {
        sourceType: "module",
      }).program;
    } catch {
      errors.push(`${path} could not be parsed to check its exported methods.`);
      continue;
    }
    const counts = countExportedMethods(program.body);
    if (counts.named > 0) errors.push(`${path} must use a default export for its method.`);
    if (counts.total > 1) errors.push(`${path} exports more than one method.`);
  }
  return errors;
}
function isLibraryMain(path, packageJson) {
  if (typeof packageJson.main !== "string") return false;
  const main = posix.normalize(packageJson.main.replaceAll("\\", "/").replace(/^\.\//u, ""));
  return path === main;
}
