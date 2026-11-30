import tokenizeWords from "./tokenize.mjs";
function normalizeSentence(text) {
  return tokenizeWords(text)
    .map(({ word }) => word.toLocaleLowerCase("en-US"))
    .join(" ");
}
export default normalizeSentence;
