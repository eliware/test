import {
  fileMutationApis,
  filesystemModules,
  temporaryDirectoryApis,
  temporaryDirectoryModules,
} from "../api-names.mjs";
import collectRestrictedModules from "./bindings/collect-restricted-modules.mjs";

export default function collectRestrictedBindings(ast) {
  const restrictedBindings = [];
  for (const module of collectRestrictedModules(ast)) {
    if (module.type === "import")
      collectImportBindings(module.node, module.name, restrictedBindings);
    else collectDynamicBindings(module.node, restrictedBindings);
  }
  return restrictedBindings;
}

function collectImportBindings(node, moduleName, restrictedBindings) {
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

function collectDynamicBindings(node, restrictedBindings) {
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
