import collectNamespaceBindings from "./namespace-bindings.mjs";
import collectRestrictedBindings from "./restricted-bindings.mjs";

export default function collectFilesystemBindings(ast) {
  return {
    namespaceBindings: collectNamespaceBindings(ast),
    restrictedBindings: collectRestrictedBindings(ast),
  };
}
