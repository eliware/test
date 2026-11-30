export default function removeMarkdownBlockCode(content) {
  const lines = content.split(/\r?\n/u);
  let fence;
  let previousLine = "";
  for (let index = 0; index < lines.length; index += 1) {
    const line = removeBlockquotePrefixes(lines[index]);
    const opening = /^ {0,3}(`{3,}|~{3,})/u.exec(line);
    if (!fence && opening) {
      fence = { marker: opening[1][0], length: opening[1].length };
      lines[index] = "";
    } else if (fence) {
      if (new RegExp(`^ {0,3}${fence.marker}{${fence.length},}\\s*$`, "u").test(line))
        fence = undefined;
      lines[index] = "";
    } else if (isIndentedCode(line, previousLine)) lines[index] = "";
    if (lines[index].trim()) previousLine = line;
  }
  return lines.join("\n");
}

function removeBlockquotePrefixes(line) {
  return line.replace(/^(?: {0,3}> ?)+/u, "");
}

function isIndentedCode(line, previousLine) {
  if (!/^(?: {4,}|\t)/u.test(line)) return false;
  const content = line.replace(/^(?: {4}|\t)/u, "");
  const priorListItem = /^\s*(?:[-+*]|\d+[.)])\s/u.test(previousLine);
  return !(priorListItem && /^(?:[-+*]|\d+[.)])\s/u.test(content));
}
