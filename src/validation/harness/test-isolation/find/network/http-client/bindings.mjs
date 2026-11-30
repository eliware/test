import readModuleBindings from "../../../../module-bindings/reader.mjs";
const methods = new Set([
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
const modules = new Set(["http", "https", "node:http", "node:https"]);
export default function collectHttpBindings(ast) {
  const bindings = new Map();
  for (const module of readModuleBindings(ast)) {
    if (!modules.has(module.name)) continue;
    for (const binding of module.bindings)
      if (
        binding.imported === "*" ||
        binding.imported === "default" ||
        methods.has(binding.imported)
      )
        bindings.set(binding.local, module.name);
  }
  return bindings;
}
