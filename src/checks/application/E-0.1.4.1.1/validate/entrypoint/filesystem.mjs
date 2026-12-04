import validateEntrypointTargets from "./targets.mjs";
import collectEntrypointTargets from "./collect-entrypoint-targets.mjs";

export default async function validateEntrypointFilesystem(context = {}, dependencies = {}) {
  const packageJson = context.packageJson ?? {};
  const targets = collectEntrypointTargets(packageJson);
  const root = context.root ?? process.cwd();
  const checkPath = dependencies.lstat ?? dependencies.stat;
  const errors = await validateEntrypointTargets(targets, root, checkPath);
  return { targets, errors };
}
