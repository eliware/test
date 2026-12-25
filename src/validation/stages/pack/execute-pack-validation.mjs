import execute from "../../shared/process/execute-child-process.mjs";
import validatePackManifest from "./validate/pack/manifest.mjs";
import getPackProcessDiagnostic from "./pack/process-diagnostic.mjs";
export default async function executePackValidation({
  root,
  packageJson,
  executePack,
  mode,
  runPack,
  toolArgs = [],
}) {
  if (!(executePack || mode === "pack") || (mode !== null && mode !== "pack")) return null;
  try {
    const result = await runPack(root, execute, undefined, toolArgs);
    const processDiagnostic = getPackProcessDiagnostic(result);
    if (processDiagnostic) return processDiagnostic;
    const manifestError = validatePackManifest(
      result.stdout ?? "",
      packageJson?.files,
      packageJson?.name,
      packageJson,
    );
    if (manifestError) return manifestError;
  } catch (error) {
    return `npm pack could not be started: ${error.message}`;
  }
  return null;
}
