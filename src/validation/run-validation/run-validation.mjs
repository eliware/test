import resolveValidationDependencies from "../run-validation.mjs";
import prepareValidationPlan from "../planning/prepare-validation/plan.mjs";
import finalizeValidationRun from "../check-execution/finalize-validation-run.mjs";
async function runValidation(root, ignoredRuleIds, options = {}) {
  const dependencies = resolveValidationDependencies(options.dependencies);
  const {
    loadValidationTarget: loadTarget,
    readProfileCombinationPolicy: readProfileCombinationPolicyFn,
    selectConventionChecks: selectChecks,
    discoverAllChecks: discoverChecks,
    validateBundledDirectiveCompleteness: validateCompleteness,
    prepareValidationExemptions: prepareExemptions,
    findRepositoryEntries: findFiles,
    executeValidationPlan: executePlan,
  } = dependencies;
  const plan = await prepareValidationPlan(root, ignoredRuleIds, options, {
    loadValidationTarget: loadTarget,
    readProfileCombinationPolicy: readProfileCombinationPolicyFn,
    selectConventionChecks: selectChecks,
    discoverAllChecks: discoverChecks,
    validateBundledDirectiveCompleteness: validateCompleteness,
    prepareValidationExemptions: prepareExemptions,
    findRepositoryEntries: findFiles,
  });
  let result;
  let planFailure;
  try {
    result = await executePlan(plan.checks, plan.context, plan.exemptions);
  } catch (error) {
    planFailure = {
      error,
    };
  }
  return finalizeValidationRun({
    result,
    planFailure,
  });
}
export default runValidation;
