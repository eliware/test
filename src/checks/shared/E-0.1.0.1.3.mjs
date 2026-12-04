import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import resolveReadmeHeadings from "./E-0.1.0.1.3/resolve-readme-headings.mjs";
import validateReadmeStructure from "./E-0.1.0.1.3/validate-readme/structure.mjs";
import validateReadmeBranding from "./E-0.1.0.1.3/validate-readme/branding.mjs";
import validateReadmeLinks from "./E-0.1.0.1.3/validate-readme/links.mjs";
import validateReadmeCompositionOrder from "./E-0.1.0.1.3/validate-readme/composition-order.mjs";
import validateReadmeSpecificationsIndex from "./E-0.1.0.1.3/validate-readme/specifications/index.mjs";
export const ruleId = "E-0.1.0.1.3";
export const declaringProfile = "general";
export const requiredProfiles = ["general"];
export default async function run(context = {}, dependencies = {}) {
  const root = context.root ?? process.cwd();
  let readme;
  try {
    readme = await (dependencies.read ?? readFile)(join(root, "README.md"), "utf8");
  } catch {
    return fail(ruleId, "README.md is required.");
  }
  const headings = resolveReadmeHeadings(context.packageJson);
  const specificationsIndexError = await validateReadmeSpecificationsIndex(readme, headings, () =>
    (dependencies.read ?? readFile)(join(root, "specs/README.md"), "utf8"),
  );
  const errors = [
    specificationsIndexError,
    validateReadmeStructure(readme, headings, context.packageJson),
    validateReadmeCompositionOrder(readme, headings),
    validateReadmeBranding(readme, context.packageJson),
    validateReadmeLinks(readme, context.packageJson),
  ].filter(Boolean);
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}
