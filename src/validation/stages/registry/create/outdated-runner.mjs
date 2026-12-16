import runNpmOutdated from "../../outdated/run-npm-outdated.mjs";
import createValidationStageResult from "../../shared/create-validation-stage-result.mjs";
export default function createOutdatedRunner(runOutdated = runNpmOutdated) {
  return async (context) => {
    try {
      const value = await runOutdated(context.root, {
        env: context.env ?? process.env,
      });
      context.outdatedDependencies = value.dependencies;
      const message = value.outdated.length
        ? `WARNING: Outdated packages: ${value.outdated.join(", ")}.`
        : "";
      const result = createValidationStageResult("outdated", 0, message, value);
      if (message) result.status = "warning";
      return result;
    } catch (error) {
      return createValidationStageResult("outdated", 8, error.message);
    }
  };
}
