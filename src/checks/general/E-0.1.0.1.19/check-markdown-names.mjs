export default function checkMarkdownNames(file, content, projectNames, packageDescription) {
  const failures = [];
  const masked = content.split("");
  maskMatches(masked, /MIT © Eliware(?=\]\(LICENSE\))/gu);
  const definitionPattern = /^\s{0,3}\[([^\]\r\n]+)\]:\s*(?:<([^>\r\n]+)>|(\S+))/gmu;
  const definitionMatches = [...content.matchAll(definitionPattern)];
  const definitions = new Map(
    definitionMatches.map(([, label, angle, plain]) => [
      label.trim().toLowerCase(),
      angle ?? plain,
    ]),
  );
  const definitionIndexes = new Set(definitionMatches.map((match) => match.index));
  const linkPattern = /(?<!!)\[([^\]\r\n]+)\](?:\(([^)\r\n]+)\)|\[([^\]\r\n]*)\])?/gu;
  for (const match of content.matchAll(linkPattern)) {
    if (definitionIndexes.has(match.index)) continue;
    const reference = (match[3] || match[1]).trim().toLowerCase();
    const target = match[2] ?? definitions.get(reference);
    if (!target) continue;
    let url;
    try {
      const destination = /^(?:<([^>]+)>|(\S+))/u.exec(target.trim());
      url = new URL(destination?.[1] ?? destination?.[2]);
    } catch {
      continue;
    }
    const repoMatch = /^\/eliware\/([^/]+)\/?$/iu.exec(url.pathname);
    const repositoryName = repoMatch?.[1].toLowerCase();
    const scopeLabel = /^@eliware\/([^/]+)$/iu.exec(match[1].trim());
    const labelProject = match[1].trim().toLowerCase();
    if (
      url.hostname.toLowerCase() !== "github.com" ||
      !repoMatch ||
      !projectNames.has(repositoryName) ||
      (labelProject !== repositoryName && scopeLabel?.[1].toLowerCase() !== repositoryName)
    )
      continue;
    const label = match[1].trim();
    const correction = scopeLabel ? `@eliware/${repositoryName}` : repositoryName;
    if (label !== correction)
      failures.push(formatFailure(file, content, match.index + 1, label, correction));
    if (scopeLabel) maskRange(masked, match.index + 1, label.length);
  }
  for (const match of content.matchAll(/\]\(([^)\r\n]+)\)/gu))
    maskRange(masked, match.index + 2, match[1].length);
  for (const match of definitionMatches) {
    const destination = match[2] ?? match[3];
    maskRange(masked, match.index + match[0].lastIndexOf(destination), destination.length);
  }
  maskMatches(masked, /https?:\/\/[^\s)>]+/giu);
  maskMatches(masked, /(?:^|[^A-Za-z0-9_])\/(?:[^/\s]+\/)+[^/\s]*/gu);
  maskMatches(masked, /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/giu);
  if (file === "README.md" && typeof packageDescription === "string" && packageDescription) {
    const descriptionIndex = content.indexOf(packageDescription);
    if (descriptionIndex >= 0) maskRange(masked, descriptionIndex, packageDescription.length);
  }
  const prose = masked.join("");
  const referencePattern = /@([^/\s]+)\/([^/\s.,!?;:)\]]+)/gu;
  for (const match of prose.matchAll(referencePattern)) {
    const scope = match[1];
    const rawProject = match[2];
    const project = projectNames.has(rawProject.toLowerCase())
      ? rawProject
      : rawProject.replace(/[*_]+$/u, "");
    if (scope.toLowerCase() !== "eliware" || !projectNames.has(project.toLowerCase())) continue;
    const actual = `@${scope}/${project}`;
    const correction = `@eliware/${project.toLowerCase()}`;
    if (actual !== correction)
      failures.push(formatFailure(file, content, match.index + 1, actual, correction));
    maskRange(masked, match.index, actual.length);
  }
  for (const match of masked.join("").matchAll(/\beliware\b/giu)) {
    const actual = match[0];
    if (actual !== "eliware")
      failures.push(formatFailure(file, content, match.index + 1, actual, "eliware"));
  }
  return failures;
}

function maskMatches(characters, pattern) {
  for (const match of characters.join("").matchAll(pattern))
    maskRange(characters, match.index, match[0].length);
}

function maskRange(characters, index, length) {
  characters.fill(" ", index, index + length);
}

function formatFailure(file, content, index, actual, correction) {
  const line = content.slice(0, index).split("\n").length;
  return `${file}:${line}: ${JSON.stringify(actual)} should be ${JSON.stringify(correction)}.`;
}
