import createRepositoryInventory from "../shared/repository/create-repository/inventory.mjs";
export default function createValidationContext(root, packageJson, options = {}) {
  const repositoryInventory =
    options.repositoryInventory ??
    createRepositoryInventory(root, {
      focusedScope: options.focusedScope,
      findEntries: options.findRepositoryEntries,
      expandedDirectories: options.expandedDirectories,
      includeTestResults: options.includeTestResults,
      includeTestResultsUnder: options.includeTestResultsUnder,
    });
  return {
    root,
    coverageDirectory: options.coverageDirectory,
    packageJson,
    ...(options.env
      ? {
          env: options.env,
        }
      : {}),
    executeJest: options.executeJest === true,
    executeLint: options.executeLint === true,
    executeAudit: options.executeAudit === true,
    executeOutdated: options.executeOutdated === true,
    executePack: options.executePack === true,
    executeTypecheck: options.executeTypecheck === true,
    executeBuild: options.executeBuild === true,
    executePackageChecks: options.executePackageChecks === true,
    executeFormat: options.executeFormat === true,
    mode: options.mode ?? null,
    modeRuleId: options.modeRuleId ?? null,
    jestArgs: options.jestArgs ?? [],
    toolArgs: options.toolArgs ?? [],
    timing: options.timing,
    validationSummary: options.validationSummary ?? {},
    writeOutput: options.writeOutput,
    writeCliOutput: options.writeCliOutput,
    repositoryInventory,
    parseAst: options.parseAst ?? repositoryInventory.parseAst,
    ...(options.repositoryFiles
      ? {
          repositoryFiles: options.repositoryFiles,
        }
      : {}),
    ...(options.focusedScope
      ? {
          focusedScope: options.focusedScope,
        }
      : {}),
  };
}
