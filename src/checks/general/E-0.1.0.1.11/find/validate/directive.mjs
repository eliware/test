import countWords from "../../word-tools/count-words.mjs";
import normalizeSentence from "../../word-tools/normalize-sentence.mjs";
import stripNonProseText from "../../strip-nonprose-text.mjs";
import findDictionaryViolations from "../dictionary-violations.mjs";

export default function validateDirective(path, block, dictionary, exactSentences) {
  const text = stripNonProseText(block.text);
  if (exactSentences.has(normalizeSentence(text))) return [];
  const errors = [];
  const count = countWords(text);
  if (count > 20) errors.push(`${path}:${block.line} directive has ${count} words. Limit: 20.`);
  if (text.includes(";")) errors.push(`${path}:${block.line} directive uses a semicolon.`);
  return [...errors, ...findDictionaryViolations(path, { ...block, text }, dictionary)];
}
