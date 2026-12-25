import { join } from "node:path";
import validateWorkspaceLauncher from "./launcher.mjs";

export default async function validateWorkspaceLauncherFile(path, root, sources, readText) {
  try {
    const text = await readText(join(root, path));
    if (!/\.m?js$/u.test(path) || !validateWorkspaceLauncher(text, path, sources))
      return `${path} must only launch source modules and pass inputs or results.`;
  } catch {
    return `${path} could not be read as a workspace launcher.`;
  }
  return null;
}
