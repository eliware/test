export default function isMockedRequest(callee, mocks, mockedClients, moduleName) {
  if (mocks.has(moduleName)) return true;
  return mockedClients.has(rootName(callee.object));
}

function rootName(node) {
  if (node?.type === "Identifier") return node.name;
  if (["MemberExpression", "OptionalMemberExpression"].includes(node?.type))
    return rootName(node.object);
  return undefined;
}
