import trackNamespaceAlias from "../track-namespace-alias.mjs";
import visitAst from "../../visit-ast.mjs";
import collectRestrictedModules from "./bindings/collect-restricted-modules.mjs";

export default function collectNamespaceBindings(ast) {
  const namespaceBindings = new Set();
  const modulesByNode = new Map(
    collectRestrictedModules(ast).map((module) => [module.node, module]),
  );
  visitAst(ast, (node) => {
    const module = modulesByNode.get(node);
    if (module?.type === "import") {
      collectImportNamespaceBindings(node, namespaceBindings);
      return;
    }
    if (node.type !== "VariableDeclarator") return;
    trackNamespaceAlias(node, namespaceBindings);
    if (module?.type === "dynamic" && node.id.type === "Identifier")
      namespaceBindings.add(node.id.name);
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
