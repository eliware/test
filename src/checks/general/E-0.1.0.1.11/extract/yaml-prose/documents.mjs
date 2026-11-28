import parseBoundedYamlDocuments from "../../../../../validation/shared/yaml/parse-bounded-yaml-documents.mjs";
import collectYamlProse from "./collect-prose.mjs";

export default function extractYamlDocumentsProse(source, path = "YAML input") {
  const blocks = [];
  const normalizedPath = path.replaceAll("\\", "/");
  const lineCharacters = normalizedPath.startsWith("specs/") ? undefined : Number.MAX_SAFE_INTEGER;
  const documents = parseBoundedYamlDocuments(source, path, { lineCharacters });
  for (const document of documents) {
    if (document.errors.length) continue;
    blocks.push(...collectYamlProse(source, document.contents));
  }
  return blocks;
}
