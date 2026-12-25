import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import loadUnapprovedDictionary from "./E-0.1.0.1.11/load/unapproved-dictionary.mjs";
import loadExactExamples from "./E-0.1.0.1.11/load/exact-examples.mjs";
import validateRepositoryLanguageFiles from "./E-0.1.0.1.11/validate/repository-language-files.mjs";
import formatLanguageGuidance from "./E-0.1.0.1.11/validate/format-guidance.mjs";
export const ruleId = "E-0.1.0.1.11";
export default async function run(context = {}, dependencies = {}) {
  const inventory = context.repositoryInventory;
  if (!inventory?.files || !inventory.readText)
    return fail(ruleId, "Repository language files could not be inspected.");
  try {
    const files = await inventory.files("repository");
    const exactSentences = await (dependencies.loadExactExamples ?? loadExactExamples)(
      dependencies.exampleFiles,
    );
    const dictionary = loadUnapprovedDictionary();
    const errors = await validateRepositoryLanguageFiles(
      files,
      inventory,
      dictionary,
      exactSentences,
    );
    return errors.length ? fail(ruleId, formatLanguageGuidance(errors)) : pass(ruleId);
  } catch (error) {
    return fail(ruleId, `Repository language files could not be inspected: ${error.message}`);
  }
}
