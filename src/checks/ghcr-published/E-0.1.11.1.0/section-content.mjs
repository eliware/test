export default function extractGhcrSectionContent(content) {
  const lines = content.split(/\r?\n/u);
  const heading = lines.indexOf("## GHCR publication");
  if (heading < 0) return [];
  const nextHeading = lines.findIndex((line, index) => index > heading && /^##\s/u.test(line));
  return lines.slice(heading, nextHeading < 0 ? undefined : nextHeading);
}
