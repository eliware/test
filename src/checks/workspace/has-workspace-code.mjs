import isWorkspaceValidationScript from "./is-workspace-validation-script.mjs";

export default function hasWorkspaceCode(entries, packageJson = {}) {
  if (entries.some(({ path }) => /^(?:src|tests|scripts)(?:\/|$)/u.test(path))) return true;
  return Object.entries(packageJson.scripts ?? {}).some(
    ([name, command]) => !isWorkspaceValidationScript(name, command, packageJson),
  );
}
