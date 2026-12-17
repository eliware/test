import { parse } from "@babel/parser";
import { posix } from "node:path";

export default function validateWorkspaceLauncher(text, path, sources) {
  let body;
  try {
    body = parse(text, { sourceType: "module" }).program.body;
  } catch {
    return false;
  }
  const imports = new Set();
  const bindings = new Set();
  const state = { called: false };
  for (const node of body) {
    if (node.type === "ImportDeclaration") {
      const target = posix.normalize(posix.join(posix.dirname(path), node.source.value));
      if (
        !node.source.value.startsWith(".") ||
        !sources.includes(target) ||
        !node.specifiers.length
      )
        return false;
      for (const specifier of node.specifiers) imports.add(specifier.local.name);
    } else if (node.type === "VariableDeclaration") {
      if (node.kind !== "const") return false;
      for (const declaration of node.declarations) {
        if (
          declaration.id.type !== "Identifier" ||
          !isValue(declaration.init, imports, bindings, state)
        )
          return false;
        bindings.add(declaration.id.name);
      }
    } else if (node.type === "ExpressionStatement") {
      const expression = node.expression;
      if (expression.type === "AssignmentExpression") {
        if (
          expression.operator !== "=" ||
          !isProcessMember(expression.left, "exitCode") ||
          !isValue(expression.right, imports, bindings, state)
        )
          return false;
      } else if (
        isProcessMember(expression.callee, "exit") &&
        expression.type === "CallExpression"
      ) {
        if (
          expression.arguments.length !== 1 ||
          !isValue(expression.arguments[0], imports, bindings, state)
        )
          return false;
      } else if (!isValue(expression, imports, bindings, state)) return false;
    } else return false;
  }
  return state.called;
}

function isProcessMember(node, name) {
  return (
    node?.type === "MemberExpression" &&
    !node.computed &&
    node.object.type === "Identifier" &&
    node.object.name === "process" &&
    node.property.type === "Identifier" &&
    node.property.name === name
  );
}

function isValue(node, imports, bindings, state) {
  if (node.type === "AwaitExpression") return isValue(node.argument, imports, bindings, state);
  if (["StringLiteral", "NumericLiteral", "BooleanLiteral", "NullLiteral"].includes(node.type))
    return true;
  if (node.type === "Identifier") return bindings.has(node.name);
  if (isProcessMember(node, "argv")) return true;
  if (node.type === "MemberExpression" && node.computed && isProcessMember(node.object, "argv"))
    return node.property.type === "NumericLiteral";
  if (node.type !== "CallExpression") return false;
  const imported = node.callee.type === "Identifier" && imports.has(node.callee.name);
  const argvSlice =
    node.callee.type === "MemberExpression" &&
    !node.callee.computed &&
    isProcessMember(node.callee.object, "argv") &&
    node.callee.property.name === "slice";
  if (!imported && !argvSlice) return false;
  if (!node.arguments.every((argument) => isValue(argument, imports, bindings, state)))
    return false;
  if (imported) state.called = true;
  return true;
}
