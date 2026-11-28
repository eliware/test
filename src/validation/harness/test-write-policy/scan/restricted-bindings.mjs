import visitAst from "../../visit-ast.mjs";
import {
  fileMutationApis,
  filesystemModules,
  restrictedModules,
  temporaryDirectoryApis,
  temporaryDirectoryModules,
} from "../api-names.mjs";
import getRestrictedModuleName from "../collect/mocked-modules/get-restricted-module-name.mjs";
import isModuleMockedForLoad from "../collect/mocked-modules/is-module-mocked-for-load.mjs";

export default function collectRestrictedBindings(ast) {
  const restrictedBindings = [];
  visitAst(ast, (node) => {
    if (node.type === "ImportDeclaration") {
      collectImportBindings(node, restrictedBindings);
      return;
    }
    if (node.type === "VariableDeclarator") collectDynamicBindings(node, ast, restrictedBindings);
  });
  return restrictedBindings;
}

function collectImportBindings(node, restrictedBindings) {
  const moduleName = node.source.value;
  for (const specifier of node.specifiers) {
    const importedName = specifier.imported?.name ?? specifier.imported?.value;
    if (
      (filesystemModules.has(moduleName) && fileMutationApis.has(importedName)) ||
      (temporaryDirectoryModules.has(moduleName) && temporaryDirectoryApis.has(importedName))
    )
      restrictedBindings.push({
        node: specifier,
        name: importedName,
        type: "import",
      });
  }
}

function collectDynamicBindings(node, ast, restrictedBindings) {
  const init = node.init?.type === "AwaitExpression" ? node.init.argument : node.init;
  const moduleName = getRestrictedModuleName(init);
  if (moduleName && isModuleMockedForLoad(ast, moduleName, init)) return;
  const dynamicImport = init?.type === "ImportExpression" && restrictedModules.has(moduleName);
  const dynamicRequire =
    init?.type === "CallExpression" &&
    init.callee.type === "Identifier" &&
    init.callee.name === "require" &&
    restrictedModules.has(moduleName);
  if (!dynamicImport && !dynamicRequire) return;
  if (node.id.type !== "ObjectPattern") return;
  for (const property of node.id.properties) {
    const name = property.key?.name ?? property.key?.value;
    if (fileMutationApis.has(name) || temporaryDirectoryApis.has(name))
      restrictedBindings.push({
        node: property,
        name,
        type: "binding",
      });
  }
}
