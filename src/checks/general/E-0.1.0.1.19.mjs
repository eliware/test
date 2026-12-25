import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import checkMarkdownNames from "./E-0.1.0.1.19/check-markdown-names.mjs";
import loadProjectNames from "./E-0.1.0.1.19/project-names.mjs";
import removeMarkdownCode from "./E-0.1.0.1.4/extract-markdown/remove/markdown-code.mjs";

export const ruleId = "E-0.1.0.1.19";

export default async function run(context = {}, dependencies = {}) {
  const inventory = context.repositoryInventory;
  if (!inventory?.files || !inventory?.readText)
    return fail(ruleId, "Repository Markdown files could not be inspected.");
  const projectNames = await loadProjectNames(context.packageJson, dependencies);
  try {
    const files = (await inventory.files("repository"))
      .filter((file) => file.toLowerCase().endsWith(".md"))
      .sort();
    const failures = [];
    for (const file of files) {
      const content = removeMarkdownCode(await inventory.readText(file));
      failures.push(
        ...checkMarkdownNames(file, content, projectNames, context.packageJson?.description),
      );
    }
    failures.sort((left, right) => lineNumber(left) - lineNumber(right));
    return failures.length ? fail(ruleId, failures.join("\n")) : pass(ruleId);
  } catch (error) {
    return fail(ruleId, `Repository Markdown files could not be inspected: ${error.message}`);
  }
}

function lineNumber(failure) {
  return Number(/:(\d+):/u.exec(failure)?.[1]);
}
