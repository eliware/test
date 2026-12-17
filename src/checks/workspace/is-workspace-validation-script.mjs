export default function isWorkspaceValidationScript(name, command, packageJson = {}) {
  if (!name || typeof command !== "string" || !/^[\w.-]+(?:\s+[\w./:=+-]+)*$/u.test(command))
    return false;
  const tool = command.split(/\s+/u)[0];
  if (tool === "eliware-test") return true;
  if (["node", "npm", "npx", "bun", "deno"].includes(tool)) return false;
  return [
    packageJson.dependencies,
    packageJson.devDependencies,
    packageJson.optionalDependencies,
  ].some((dependencies) => Object.hasOwn(dependencies ?? {}, tool));
}
