import getOverrideScope from "./get-override-scope.mjs";
export default function resolvePackageOverride(
  overrides,
  parentName,
  dependencyName,
  scopes = undefined,
) {
  if (!overrides || typeof overrides !== "object" || Array.isArray(overrides)) return undefined;
  const names = scopes ?? (parentName ? [parentName] : []);
  let scoped;
  for (let index = names.length; index > 0; index -= 1) {
    const rule = getOverrideScope(overrides, names.slice(0, index));
    if (rule && typeof rule === "object" && !Array.isArray(rule)) {
      scoped = overrideValue(rule[dependencyName], ".");
      if (scoped !== undefined) break;
    }
  }
  return scoped ?? overrideValue(overrides[dependencyName], ".");
}
function overrideValue(rule, key) {
  if (typeof rule === "string") return rule;
  if (!rule || typeof rule !== "object" || Array.isArray(rule)) return undefined;
  return typeof rule[key] === "string" ? rule[key] : undefined;
}
