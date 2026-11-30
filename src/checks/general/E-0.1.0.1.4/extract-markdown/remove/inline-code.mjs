export default function removeMarkdownInlineCode(content, preserveText = false) {
  return content.replace(/(`+)([^`]*?)\1/gu, preserveText ? "$2" : "");
}
