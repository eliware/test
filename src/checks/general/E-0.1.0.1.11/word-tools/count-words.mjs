import tokenizeWords from "./tokenize.mjs";
function countWords(text) {
  return tokenizeWords(text).length;
}
export default countWords;
