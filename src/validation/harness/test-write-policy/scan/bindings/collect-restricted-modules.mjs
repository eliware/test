import visitAst from "../../../visit-ast.mjs";
import { restrictedModules } from "../../api-names.mjs";
import getRestrictedModuleName from "../../collect/mocked-modules/get-restricted-module-name.mjs";
import isModuleMockedForLoad from "../../collect/mocked-modules/is-module-mocked-for-load.mjs";

export default function collectRestrictedModules(ast) {
  const modules = [];
  visitAst(ast, (node) => {
    if (node.type === "ImportDeclaration") {
      modules.push({
        node,
        name: node.source.value,
        type: "import",
      });
      return;
    }
    if (node.type !== "VariableDeclarator") return;
    const init = node.init?.type === "AwaitExpression" ? node.init.argument : node.init;
    const name = getRestrictedModuleName(init);
    if (!restrictedModules.has(name) || isModuleMockedForLoad(ast, name, init)) return;
    modules.push({
      node,
      name,
      type: "dynamic",
    });
  });
  return modules;
}
