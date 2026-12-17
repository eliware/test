import isProcessMember from "./process-member.mjs";

export default function isValue(node, imports, bindings, state) {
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
