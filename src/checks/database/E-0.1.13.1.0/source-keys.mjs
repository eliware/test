import { parse } from "@babel/parser";
import visitAst from "../../application/E-0.1.4.1.3/visit-ast.mjs";
import classifyConnectionKey from "./connection-key.mjs";

export default function collectDatabaseSourceKeys(source) {
  const program = parse(source, { sourceType: "unambiguous", plugins: ["jsx"] }).program;
  const keys = new Set();
  const add = (key) => {
    if (typeof key === "string" && classifyConnectionKey(key)) keys.add(key);
  };
  visitAst(program, (node) => {
    if (
      node.type === "VariableDeclarator" &&
      node.id.type === "Identifier" &&
      /(?:env|environment|required)/iu.test(node.id.name) &&
      node.init?.type === "ArrayExpression"
    )
      for (const item of node.init.elements) if (item?.type === "StringLiteral") add(item.value);
    if (
      ["CallExpression", "OptionalCallExpression"].includes(node.type) &&
      node.arguments.some(isEnvironment)
    )
      for (const argument of node.arguments)
        if (argument.type === "StringLiteral") add(argument.value);
    if (
      node.type === "StringLiteral" &&
      /^(?:mysql|mariadb|postgres(?:ql)?|mssql|sqlserver):\/\//iu.test(node.value)
    )
      keys.add("database URL literal");
    if (
      node.type === "TemplateLiteral" &&
      /^(?:mysql|mariadb|postgres(?:ql)?|mssql|sqlserver):\/\//iu.test(
        node.quasis[0].value.cooked ?? "",
      )
    )
      keys.add("database URL literal");
    if (
      ["MemberExpression", "OptionalMemberExpression"].includes(node.type) &&
      isEnvironment(node.object)
    )
      add(node.computed ? staticString(node.property) : node.property.name);
    if (
      node.type === "VariableDeclarator" &&
      node.id.type === "ObjectPattern" &&
      isEnvironment(node.init)
    )
      for (const property of node.id.properties)
        if (property.type === "ObjectProperty")
          add(
            property.computed
              ? staticString(property.key)
              : (property.key.name ?? property.key.value),
          );
    return false;
  });
  return [...keys].sort();
}

function isEnvironment(node) {
  return (
    (node?.type === "Identifier" && node.name === "env") ||
    (["MemberExpression", "OptionalMemberExpression"].includes(node?.type) &&
      node.object.type === "Identifier" &&
      node.object.name === "process" &&
      (node.computed
        ? staticString(node.property) === "env"
        : node.property.type === "Identifier" && node.property.name === "env"))
  );
}

function staticString(node) {
  if (node.type === "StringLiteral") return node.value;
  if (node.type === "TemplateLiteral" && node.expressions.length === 0)
    return node.quasis[0].value.cooked;
  return undefined;
}
