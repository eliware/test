import extractMarkdownAssets from "../../extract-markdown/assets.mjs";
import extractMarkdownLinks from "../../extract-markdown/links.mjs";
import validateExternalMarkdownReference from "./validate/external-reference.mjs";
export default async function validateMarkdownReferences(file, text, validateLocal) {
  const errors = [];
  for (const { reference } of [...extractMarkdownLinks(text), ...extractMarkdownAssets(text)]) {
    if (!reference) {
      errors.push(`Markdown reference link has no definition in ${file}.`);
      continue;
    }
    const external = validateExternalMarkdownReference(file, reference);
    if (external.handled) {
      if (external.error) errors.push(external.error);
      continue;
    }
    const error = await validateLocal(file, reference);
    if (error) errors.push(error);
  }
  return errors;
}
