import visitAst from "../../../../visit-ast.mjs";
import collectMockedModules from "../../../../test-write-policy/collect/mocked-modules.mjs";
import collectHttpBindings from "./bindings.mjs";
import collectMockedClients from "./mocked/clients.mjs";
import isMockedRequest from "./mocked/request.mjs";
import isUnmockedRemoteRequest from "./request-target.mjs";
export default function findHttpClientViolations(ast) {
  const bindings = collectHttpBindings(ast);
  const mocks = collectMockedModules(ast);
  const mockedClients = collectMockedClients(ast);
  const findings = [];
  visitAst(ast, (node) => {
    if (!isRequestCall(node)) return;
    const moduleName = getModuleName(node.callee, bindings);
    if (isMockedRequest(node.callee, mocks, mockedClients, moduleName)) return;
    if (isUnmockedRemoteRequest(node.callee, node.arguments, moduleName))
      findings.push(
        "must mock HTTP client requests, inject a mock client, or use a localhost URL.",
      );
  });
  return [...new Set(findings)];
}
function isRequestCall(node) {
  return node.type === "CallExpression" && ["get", "request"].includes(memberName(node.callee));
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
