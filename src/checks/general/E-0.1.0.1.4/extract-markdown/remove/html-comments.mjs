export default function removeMarkdownHtmlComments(content) {
  return content.replace(/<!--[\s\S]*?-->/gu, (comment) => comment.replace(/[^\n]/gu, ""));
}
