import findOverrideScopes from "./find-override-scopes.mjs";
import validateLockfileDependencyReferences from "./dependency-references.mjs";
export default function validateLockfilePackageEntries(packages, overrides = {}) {
  const errors = [];
  const scopes = findOverrideScopes(packages, overrides);
  for (const [path, entry] of Object.entries(packages)) {
    if (path === "") continue;
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`package-lock.json entry ${path} must be an object.`);
      continue;
    }
    if (typeof entry.version !== "string" || !entry.version) {
      errors.push(`package-lock.json entry ${path} must contain a package version.`);
      continue;
    }
    errors.push(
      ...validateLockfileDependencyReferences(
        path,
        entry,
        packages,
        overrides,
        undefined,
        scopes.get(path) ?? [[]],
      ),
    );
  }
  return errors.length ? errors.join("\n") : null;
}
