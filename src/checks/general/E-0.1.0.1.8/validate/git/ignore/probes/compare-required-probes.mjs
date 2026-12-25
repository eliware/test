import requiredIgnoreCases from "../../../ignore-patterns/required-cases.mjs";

export default function compareRequiredIgnoreProbes(ignored) {
  return requiredIgnoreCases.flatMap(([path, shouldIgnore]) => {
    if (ignored.has(path) === shouldIgnore) return [];
    return [shouldIgnore ? `${path} must be ignored.` : `${path} must not be ignored.`];
  });
}
