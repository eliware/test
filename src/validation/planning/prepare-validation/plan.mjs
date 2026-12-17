import readConventionConfig from "../read/convention-config.mjs";
import createValidationContext from "../create-validation-context.mjs";
import resolveFocusedScope from "../../../cli/resolve/focused/scope.mjs";
import selectExecutionChecks from "../select-execution-checks.mjs";
import collectValidationInventoryOptions from "../collect-validation-inventory-options.mjs";
import shouldExecuteJest from "../should-execute-jest.mjs";
import validateAppliedProfiles from "../validate/applied-profiles.mjs";
import hasWorkspaceCode from "../../../checks/workspace/has-workspace-code.mjs";
export default async function prepareValidationPlan(root, ignoredRuleIds, options, dependencies) {
  const packageJson = await dependencies.loadValidationTarget(root);
  const conventions = readConventionConfig(packageJson);
  const policy = await dependencies.readProfileCombinationPolicy();
  const profileFailure = validateAppliedProfiles(conventions.apply, policy);
  if (profileFailure) throw new Error(profileFailure);
  const requestedJest = options.executeJest;
  const executeJest = shouldExecuteJest(requestedJest, conventions.apply);
  options = {
    ...options,
    executeJest,
  };
  const allChecks = await dependencies.discoverAllChecks();
  const checks = await dependencies.selectConventionChecks(conventions, allChecks);
  const focusedScope = resolveFocusedScope(options.jestArgs ?? []);
  const executionChecks = selectExecutionChecks(checks, focusedScope);
  const inventoryOptions = collectValidationInventoryOptions(executionChecks, options.modeRuleId);
  await dependencies.validateBundledDirectiveCompleteness(allChecks, conventions.apply);
  const exemptions = dependencies.prepareValidationExemptions(
    packageJson,
    allChecks,
    ignoredRuleIds,
  );
  const context = createValidationContext(root, packageJson, {
    ...options,
    focusedScope,
    ...inventoryOptions,
    findRepositoryEntries: dependencies.findRepositoryEntries,
  });
  if (conventions.apply.includes("workspace") && requestedJest !== false) {
    const entries = await context.repositoryInventory.entries();
    context.executeJest = shouldExecuteJest(
      requestedJest,
      conventions.apply,
      hasWorkspaceCode(entries, packageJson),
    );
  }
  return { checks: executionChecks, context, exemptions };
}
