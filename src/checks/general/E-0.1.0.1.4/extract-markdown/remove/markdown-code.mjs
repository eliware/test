import removeMarkdownBlockCode from "./block-code.mjs";
import removeMarkdownInlineCode from "./inline-code.mjs";
import removeMarkdownHtmlComments from "./html-comments.mjs";
export default function removeMarkdownCode(content, { preserveInlineCodeText = false } = {}) {
  return removeMarkdownHtmlComments(
    removeMarkdownInlineCode(removeMarkdownBlockCode(content), preserveInlineCodeText),
  );
}
