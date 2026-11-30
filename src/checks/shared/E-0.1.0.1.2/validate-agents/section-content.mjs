export default function validateAgentsSectionContent(lines, sections) {
  const emptySections = sections.filter(({ index }) => {
    const nextSection = sections.find((section) => section.index > index);
    return !lines
      .slice(index + 1, nextSection?.index)
      .some((line) => line.trim() && !/^#{1,6}\s/u.test(line.trim()));
  });
  return emptySections.map(({ heading }) => `AGENTS.md section ${heading} must contain content.`);
}
