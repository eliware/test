import validateEntrypointMetadata from "./entrypoint/metadata.mjs";
import validateEntrypointFilesystem from "./entrypoint/filesystem.mjs";
import validateEntrypointStart from "./entrypoint/start.mjs";
export default async function validateApplicationEntrypoints(context = {}, dependencies = {}) {
  const packageJson = context.packageJson ?? {};
  const { targets, errors: filesystemErrors } = await validateEntrypointFilesystem(
    context,
    dependencies,
  );
  return [
    ...validateEntrypointMetadata(packageJson),
    ...filesystemErrors,
    ...validateEntrypointStart(packageJson, targets),
  ];
}
