import isProcessMember from "./launcher/process-member.mjs";
import isValue from "./launcher/value.mjs";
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
