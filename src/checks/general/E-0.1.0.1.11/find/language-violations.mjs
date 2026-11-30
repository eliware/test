import validateDirective from "./validate/directive.mjs";
import validateProseParagraph from "./validate/prose-paragraph.mjs";
export default function findLanguageViolations(path, blocks, dictionary, exactSentences) {
  const errors = [];
  for (const block of blocks) {
    if (block.kind === "directive") {
      errors.push(...validateDirective(path, block, dictionary, exactSentences));
    } else {
      errors.push(...validateProseParagraph(path, block, dictionary, exactSentences));
    }
  }
  return errors;
}
