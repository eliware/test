import readModuleBindings from "../../../module-bindings/reader.mjs";
import { restrictedModules } from "../../api-names.mjs";
import isModuleMockedForLoad from "../../collect/mocked-modules/is-module-mocked-for-load.mjs";

export default function collectRestrictedModules(ast) {
  return readModuleBindings(ast).filter(
    ({ name, expression, type }) =>
      type === "import" ||
      (restrictedModules.has(name) && !isModuleMockedForLoad(ast, name, expression)),
  );
}
