export default function updateMarkdownFence(fence, line) {
  const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/u)?.[1];
  if (!marker) return { fence, matched: false };
  if (!fence) return { fence: marker, matched: true };
  if (marker[0] === fence[0] && marker.length >= fence.length)
    return { fence: null, matched: true };
  return { fence, matched: true };
}
