import removeMarkdownCode from "../../../../general/E-0.1.0.1.4/extract-markdown/remove-markdown-code.mjs";
import collectMarkdownReferenceDefinitions from "../../../../general/E-0.1.0.1.4/extract-markdown/references.mjs";
import extractMarkdownReferenceUses from "../../../../general/E-0.1.0.1.4/extract-markdown/references/extract-markdown-reference-uses.mjs";
import extractInlineMarkdownLinks from "../../../../general/E-0.1.0.1.4/extract-markdown/extract-inline-links.mjs";
import isSpecificationsIndexTarget from "./link/is-specifications-index-target.mjs";
const referencePattern = /(?<!!)\[([^\]]+)\](?:\[([^\]]*)\])?/gu;
export default function validateReadmeSpecificationsLink(readme, expected) {
  const markdown = removeMarkdownCode(readme);
  const definitions = collectMarkdownReferenceDefinitions(markdown);
  const sections = readSections(markdown.split(/\r?\n/u));
  const contentHeadings = new Set(expected.slice(1, -3));
  let linkedFromContent = false;
  let linkedFromOtherSection = false;
  for (const section of sections) {
    const links = extractInlineMarkdownLinks(section.body);
    links.push(...extractMarkdownReferenceUses(section.body, definitions, referencePattern));
    for (const { reference } of links) {
      if (!isSpecificationsIndexTarget(reference ?? "")) continue;
      if (contentHeadings.has(section.heading)) linkedFromContent = true;
      else linkedFromOtherSection = true;
    }
  }
  if (linkedFromOtherSection)
    return "README.md must not link specs/README.md from its header, Table of Contents, or footer.";
  return linkedFromContent ? null : "README.md must link specs/README.md from a content section.";
}
function readSections(lines) {
  const sections = [
    {
      heading: "",
      body: "",
    },
  ];
  for (const line of lines) {
    const heading = line.match(/^##\s+(.+)$/u)?.[1]?.trim();
    if (heading)
      sections.push({
        heading,
        body: "",
      });
    else sections.at(-1).body += `${line}\n`;
  }
  return sections;
}
