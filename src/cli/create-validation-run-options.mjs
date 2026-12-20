import resolveValidationStageOptions from "./resolve/validation-stage-options.mjs";
import resolveFocusedScope from "./resolve/focused/scope.mjs";
export default function createValidationRunOptions(
  args,
  diagnosticOptions,
  options,
  timing,
  write,
) {
  const focusedScope = resolveFocusedScope(diagnosticOptions.jestArgs);
  return {
    ...resolveValidationStageOptions(diagnosticOptions, options),
    ...(options.env
      ? {
          env: options.env,
        }
      : {}),
    coverageDirectory: options.coverageDirectory,
    jestArgs: diagnosticOptions.jestArgs,
    toolArgs: focusedScope ? [] : diagnosticOptions.toolArgs,
    timing,
    validationSummary: options.validationSummary,
    writeOutput: write,
    writeCliOutput: options.writeCliOutput,
    ...(focusedScope
      ? {
          focusedScope,
        }
      : {}),
  };
}
