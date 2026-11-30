import { requiredIgnoreCases } from "../../../ignore-patterns.mjs";

export default function compareRequiredIgnoreProbes(ignored) {
  return requiredIgnoreCases.flatMap(([path, shouldIgnore]) => {
    if (ignored.has(path) === shouldIgnore) return [];
    return [shouldIgnore ? `${path} must be ignored.` : `${path} must not be ignored.`];
  });
}
