import visitAst from "../visit-ast.mjs";

export default function readModuleBindings(ast) {
  const modules = [];
  visitAst(ast, (node) => {
    if (node.type === "ImportDeclaration") {
      modules.push({
        node,
        name: node.source.value,
        expression: node.source,
        type: "import",
        bindings: readImportBindings(node.specifiers),
      });
      return;
    }
    if (node.type !== "VariableDeclarator") return;
    const expression = node.init?.type === "AwaitExpression" ? node.init.argument : node.init;
    const name = readLoadedModuleName(expression);
    if (typeof name === "string")
      modules.push({
        node,
        name,
        expression,
        type: "dynamic",
        bindings: readVariableBindings(node.id),
      });
  });
  return modules;
}

function readLoadedModuleName(expression) {
  if (expression?.type === "ImportExpression") return expression.source.value;
  if (expression?.type === "CallExpression" && expression.callee?.name === "require")
    return expression.arguments[0]?.value;
  return undefined;
}

function readImportBindings(specifiers) {
  return specifiers.map((specifier) => ({
    imported:
      specifier.type === "ImportSpecifier"
        ? (specifier.imported.name ?? specifier.imported.value)
        : specifier.type === "ImportDefaultSpecifier"
          ? "default"
          : "*",
    local: specifier.local.name,
  }));
}

function readVariableBindings(identifier) {
  if (identifier?.type === "Identifier") return [{ imported: "*", local: identifier.name }];
  if (identifier?.type !== "ObjectPattern") return [];
  return identifier.properties.map((property) => ({
    imported: property.key.name ?? property.key.value,
    local: (property.value?.type === "AssignmentPattern" ? property.value.left : property.value)
      ?.name,
  }));
}
