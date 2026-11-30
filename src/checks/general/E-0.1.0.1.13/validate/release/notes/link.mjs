import extractMarkdownLinks from "../../../../E-0.1.0.1.4/extract-markdown/links.mjs";
import removeMarkdownCode from "../../../../E-0.1.0.1.4/extract-markdown/remove/markdown-code.mjs";
import readReadmeSection from "../../../../../shared/readme/section.mjs";
export default function validateReleaseNotesLink(readme) {
  const section = readReadmeSection(removeMarkdownCode(readme), "Usage");
  const links = extractMarkdownLinks(section).map(({ reference }) => reference?.split("#")[0]);
  return links.some((reference) => ["RELEASE_NOTES.md", "./RELEASE_NOTES.md"].includes(reference))
    ? []
    : ["README.md Usage must contain a link to RELEASE_NOTES.md."];
}
