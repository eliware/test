import visitAst from "../../../../visit-ast.mjs";
import collectMockedModules from "../../../../test-write-policy/collect/mocked-modules.mjs";
import collectHttpBindings from "./bindings.mjs";
import collectMockedClients from "./mocked/clients.mjs";
import isMockedRequest from "./mocked/request.mjs";
import isUnmockedRemoteRequest from "./request/target.mjs";
import readHttpRequestCall from "./request/call.mjs";
export default function findHttpClientViolations(ast) {
  const bindings = collectHttpBindings(ast);
  const mocks = collectMockedModules(ast);
  const mockedClients = collectMockedClients(ast);
  const findings = [];
  visitAst(ast, (node) => {
    const request = readHttpRequestCall(node, bindings);
    if (!request) return;
    const { moduleName } = request;
    if (isMockedRequest(node.callee, mocks, mockedClients, moduleName)) return;
    if (isUnmockedRemoteRequest(node.callee, node.arguments, moduleName))
      findings.push(
        "must mock HTTP client requests, inject a mock client, or use a localhost URL.",
      );
  });
  return [...new Set(findings)];
}
