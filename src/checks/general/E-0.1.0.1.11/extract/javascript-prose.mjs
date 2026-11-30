import extractJavaScriptComments from "./javascript-prose/comments.mjs";
import collectJavaScriptProse from "./javascript-prose/collect.mjs";
import parseJavaScriptProse from "./javascript-prose/parse.mjs";
export default function extractJavaScriptProse(source, parserOptions = {}) {
  const ast = parseJavaScriptProse(source, parserOptions);
  if (!ast) return [];
  const comments = extractJavaScriptComments(ast.comments);
  return [...comments, ...collectJavaScriptProse(ast.program)];
}
