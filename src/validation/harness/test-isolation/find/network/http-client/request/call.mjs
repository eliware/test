const requestMethods = new Set([
  "get",
  "request",
  "post",
  "put",
  "delete",
  "head",
  "patch",
  "options",
  "trace",
]);
function isRequestCall(node) {
  return node.type === "CallExpression" && requestMethods.has(memberName(node.callee));
}

function getModuleName(callee, bindings) {
  return bindings.get(rootName(callee.object)) ?? bindings.get(callee.name);
}

function rootName(node) {
  if (node?.type === "Identifier") return node.name;
  if (["MemberExpression", "OptionalMemberExpression"].includes(node?.type))
    return rootName(node.object);
  return undefined;
}

function memberName(node) {
  return node?.type === "MemberExpression" || node?.type === "OptionalMemberExpression"
    ? node.computed
      ? node.property.value
      : node.property.name
    : node?.name;
}

export default function readHttpRequestCall(node, bindings) {
  if (!isRequestCall(node)) return null;
  return {
    moduleName: getModuleName(node.callee, bindings),
  };
}
