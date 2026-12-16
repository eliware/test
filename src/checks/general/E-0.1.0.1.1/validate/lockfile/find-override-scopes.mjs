import findLockfileDependencyEntry from "../find-lockfile-dependency-entry.mjs";
import getOverrideScope from "../get-override-scope.mjs";

export default function findOverrideScopes(packages, overrides = {}) {
  const scopes = new Map();
  const pending = [{ path: "", ancestors: [] }];
  const visited = new Set();
  while (pending.length) {
    const { path, ancestors } = pending.pop();
    const key = JSON.stringify([path, ancestors]);
    if (visited.has(key)) continue;
    visited.add(key);
    if (path) {
      const contexts = scopes.get(path) ?? [];
      contexts.push(ancestors);
      scopes.set(path, contexts);
    }
    const entry = packages[path];
    const fields = ["dependencies", "optionalDependencies", "peerDependencies"];
    if (!path) fields.push("devDependencies");
    for (const field of fields) {
      const dependencies = entry?.[field];
      if (!dependencies || typeof dependencies !== "object" || Array.isArray(dependencies))
        continue;
      for (const name of Object.keys(dependencies)) {
        const target = findLockfileDependencyEntry(packages, path, name);
        if (!target) continue;
        const parentRule = getOverrideScope(overrides, ancestors);
        const nested = parentRule?.[name];
        const rule = nested ?? overrides?.[name];
        const scoped = rule && typeof rule === "object" && !Array.isArray(rule);
        const next =
          scoped && !ancestors.includes(name)
            ? nested === undefined
              ? [name]
              : [...ancestors, name]
            : ancestors;
        pending.push({ path: target, ancestors: next });
      }
    }
  }
  return scopes;
}
