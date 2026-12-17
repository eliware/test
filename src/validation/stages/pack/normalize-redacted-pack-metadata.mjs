export default function normalizeRedactedPackMetadata(stdout) {
  return stdout
    .replace(/("integrity"\s*:\s*)\[REDACTED\](?=\s*[,}])/gu, '$1"[REDACTED]"')
    .replace(
      /("(?:size|unpackedSize|entryCount|mode)"\s*:\s*)(?:\d|\[REDACTED\])+/gu,
      (_match, property) => `${property}0`,
    );
}
