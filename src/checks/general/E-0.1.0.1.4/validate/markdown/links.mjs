import createLocalMarkdownReferenceValidator from "../../create-local-markdown-reference-validator.mjs";
import discoverMarkdownFiles from "./discover-files.mjs";
import validateMarkdownFiles from "./validate/markdown-files.mjs";
export default async function validateMarkdownLinks(root, context = {}, dependencies = {}) {
  const validateLocal = createLocalMarkdownReferenceValidator(root, dependencies);
  let files;
  try {
    files = await discoverMarkdownFiles(root, context);
  } catch (error) {
    return [`Markdown files could not be listed: ${error.message}`];
  }
  return validateMarkdownFiles(root, files, validateLocal, dependencies.read);
}
