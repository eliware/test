import { join } from "node:path";
import validateApplicationLayout from "../../application/E-0.1.4.1.2/validate/application/layout.mjs";
import hasWorkspaceCode from "../has-workspace-code.mjs";
import isWorkspaceValidationScript from "../is-workspace-validation-script.mjs";
import validateWorkspaceLauncher from "./validate/launcher.mjs";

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
  errors.push(...(await validateApplicationLayout(context)));
  const root = context.root ?? process.cwd();
  for (const path of files.filter((file) => file.startsWith("scripts/"))) {
    try {
      const text = await inventory.readText(join(root, path));
      if (!/\.m?js$/u.test(path) || !validateWorkspaceLauncher(text, path, sources))
        errors.push(`${path} must only launch source modules and pass inputs or results.`);
    } catch {
      errors.push(`${path} could not be read as a workspace launcher.`);
    }
  }
  return errors;
}
