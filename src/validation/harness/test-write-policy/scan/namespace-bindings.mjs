import visitAst from "../../visit-ast.mjs";
import getRestrictedModuleName from "../collect/mocked-modules/get-restricted-module-name.mjs";
import isModuleMockedForLoad from "../collect/mocked-modules/is-module-mocked-for-load.mjs";
import trackNamespaceAlias from "../track-namespace-alias.mjs";
import { restrictedModules } from "../api-names.mjs";

export default function collectNamespaceBindings(ast) {
  const namespaceBindings = new Set();
  visitAst(ast, (node) => {
    if (node.type === "ImportDeclaration") {
      collectImportNamespaceBindings(node, namespaceBindings);
      return;
    }
    if (node.type !== "VariableDeclarator") return;
    trackNamespaceAlias(node, namespaceBindings);
    collectDynamicNamespaceBinding(node, ast, namespaceBindings);
  });
  return namespaceBindings;
}

function collectImportNamespaceBindings(node, namespaceBindings) {
  for (const specifier of node.specifiers)
    if (
      specifier.type === "ImportNamespaceSpecifier" ||
      specifier.type === "ImportDefaultSpecifier"
    )
      namespaceBindings.add(specifier.local.name);
}

function collectDynamicNamespaceBinding(node, ast, namespaceBindings) {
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
  if (node.id.type === "Identifier") namespaceBindings.add(node.id.name);
}
