export default function isMarkdownParagraphBoundary(line) {
  return /^\s{0,3}(?:#{1,6}\s|[-+*]\s|\d+[.)]\s|\|)/u.test(line);
}
