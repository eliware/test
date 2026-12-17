export default function countExportedMethods(body) {
  const localMethods = new Set();
  for (const node of body) {
    const declaration = node.type === "ExportNamedDeclaration" ? node.declaration : node;
    if (declaration?.type === "FunctionDeclaration" && declaration.id)
      localMethods.add(declaration.id.name);
    if (declaration?.type === "VariableDeclaration")
      for (const item of declaration.declarations)
        if (isFunction(item.init) && item.id.type === "Identifier") localMethods.add(item.id.name);
  }
  let total = 0;
  let named = 0;
  for (const node of body) {
    if (
      node.type === "ExportDefaultDeclaration" &&
      isExportedFunction(node.declaration, localMethods)
    )
      total += 1;
    if (node.type !== "ExportNamedDeclaration") continue;
    const declarations = node.declaration;
    if (declarations?.type === "FunctionDeclaration") {
      total += 1;
      named += 1;
    } else if (declarations?.type === "VariableDeclaration") {
      for (const item of declarations.declarations)
        if (isFunction(item.init) && item.id.type === "Identifier") {
          total += 1;
          named += 1;
        }
    }
    for (const specifier of node.specifiers) {
      if (node.source || !localMethods.has(specifier.local.name)) continue;
      total += 1;
      if (specifier.exported.name !== "default") named += 1;
    }
  }
  return {
    total,
    named,
  };
}
function isExportedFunction(node, localMethods) {
  return isFunction(node) || (node.type === "Identifier" && localMethods.has(node.name));
}
function isFunction(node) {
  return ["ArrowFunctionExpression", "FunctionExpression", "FunctionDeclaration"].includes(
    node?.type,
  );
}
