import cleanMarkdownProseLine from "./markdown/clean-line.mjs";
import createProseParagraphCollector from "./paragraph-collector.mjs";
import updateMarkdownFence from "./markdown/fence-state.mjs";
import isMarkdownParagraphBoundary from "./markdown/paragraph-boundary.mjs";
export default function extractMarkdownProse(source) {
  const lines = source.replace(/\r\n?/gu, "\n").split("\n");
  const paragraphs = createProseParagraphCollector();
  let fence = null;
  let htmlComment = false;
  for (const [index, rawLine] of lines.entries()) {
    const fenceState = updateMarkdownFence(fence, rawLine);
    if (fenceState.matched) {
      fence = fenceState.fence;
      paragraphs.flush();
      continue;
    }
    if (fence) continue;
    const cleaned = cleanMarkdownProseLine(rawLine, htmlComment);
    htmlComment = cleaned.htmlComment;
    const line = cleaned.text;
    if (!line) {
      paragraphs.flush();
      continue;
    }
    const boundary = isMarkdownParagraphBoundary(rawLine);
    if (boundary) paragraphs.flush();
    paragraphs.append(line, index + 1);
    if (boundary) paragraphs.flush();
  }
  return paragraphs.finish();
}
