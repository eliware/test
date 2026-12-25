import hasWorkspaceCode from "../has-code.mjs";
import isWorkspaceValidationScript from "../is-validation-script.mjs";
import validateWorkspaceLauncherFile from "../validate-launcher-file.mjs";

export default async function validateWorkspaceLayout(context) {
  const inventory = context.repositoryInventory;
  if (!hasWorkspaceCode(await inventory.entries(), context.packageJson)) return [];
  const files = await inventory.files("all");
  const sources = files.filter((path) => /^src\/.*\.mjs$/u.test(path));
  const tests = files.filter((path) => /^tests\/.*\.test\.mjs$/u.test(path));
  const errors = [];
  if (!sources.length) errors.push("Workspace code requires source files in src/.");
  if (!tests.length) errors.push("Workspace code requires test files in tests/.");
  for (const [name, command] of Object.entries(context.packageJson?.scripts ?? {})) {
    if (isWorkspaceValidationScript(name, command, context.packageJson)) continue;
    const target =
      typeof command === "string" && !/[;&|<>]/u.test(command)
        ? /^node\s+["']?(?:\.\/)?(scripts\/[\w./-]+\.m?js)["']?(?:\s+[\w./:=+-]+)*$/u.exec(
            command,
          )?.[1]
        : undefined;
    if (!target || !files.includes(target))
      errors.push(`Package script ${name} must invoke a workspace launcher in scripts/.`);
  }
  const root = context.root ?? process.cwd();
  for (const path of files.filter((file) => file.startsWith("scripts/"))) {
    const error = await validateWorkspaceLauncherFile(path, root, sources, (file) =>
      inventory.readText(file),
    );
    if (error) errors.push(error);
  }
  return errors;
}
