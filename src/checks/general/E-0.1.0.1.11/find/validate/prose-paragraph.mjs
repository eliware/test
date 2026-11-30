import countWords from "../../word-tools/count-words.mjs";
import normalizeSentence from "../../word-tools/normalize-sentence.mjs";
import splitSentences from "../../word-tools/split-sentences.mjs";
import stripNonProseText from "../../strip-nonprose-text.mjs";
import findDictionaryViolations from "../dictionary-violations.mjs";

export default function validateProseParagraph(path, block, dictionary, exactSentences) {
  const sentences = splitSentences(stripNonProseText(block.text));
  const errors = [];
  if (sentences.length > 6)
    errors.push(`${path}:${block.line} paragraph has ${sentences.length} sentences. Limit: 6.`);
  sentences.forEach((sentence, index) => {
    if (exactSentences.has(normalizeSentence(sentence))) return;
    const count = countWords(sentence);
    if (count > 25)
      errors.push(`${path}:${block.line} sentence ${index + 1} has ${count} words. Limit: 25.`);
    if (sentence.includes(";"))
      errors.push(`${path}:${block.line} sentence ${index + 1} uses a semicolon.`);
    errors.push(...findDictionaryViolations(path, { ...block, text: sentence }, dictionary));
  });
  return errors;
}
