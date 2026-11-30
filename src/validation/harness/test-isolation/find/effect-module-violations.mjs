import visitAst from "../../visit-ast.mjs";
import isModuleMockedForLoad from "../../test-write-policy/collect/mocked-modules/is-module-mocked-for-load.mjs";
const effectModules = new Set([
  "fs",
  "fs/promises",
  "process",
  "child_process",
  "net",
  "tls",
  "dgram",
  "dns",
  "undici",
  "ws",
  "node-fetch",
  "axios",
  "got",
]);
export default function findEffectModuleViolations(ast) {
  const findings = [];
  visitAst(ast, (node) => {
    const moduleName = readModuleName(node);
    if (moduleName && isEffectModule(moduleName) && !isModuleMockedForLoad(ast, moduleName, node))
      findings.push(`must mock effect module ${moduleName} or inject its dependency.`);
  });
  return [...new Set(findings)];
}
function isEffectModule(moduleName) {
  return effectModules.has(moduleName) || effectModules.has(moduleName.replace(/^node:/u, ""));
}
function readModuleName(node) {
  if (["ImportDeclaration", "ExportNamedDeclaration", "ExportAllDeclaration"].includes(node.type))
    return node.source?.value;
  if (node.type === "ImportExpression") return node.source?.value;
  if (
    node.type === "CallExpression" &&
    (["require", "import"].includes(node.callee?.name) || isModuleRequire(node.callee)) &&
    node.arguments[0]?.type === "StringLiteral"
  )
    return node.arguments[0].value;
  return null;
}
function isModuleRequire(callee) {
  return (
    callee?.type === "MemberExpression" &&
    callee.object?.name === "module" &&
    (callee.computed ? callee.property?.value : callee.property?.name) === "require"
  );
}
