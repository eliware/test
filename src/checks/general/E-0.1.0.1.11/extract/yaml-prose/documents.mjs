import parseBoundedYamlDocuments from "../../../../../validation/shared/yaml/parse-bounded-yaml-documents.mjs";
import collectYamlProse from "./collect-prose.mjs";

export default function extractYamlDocumentsProse(source, path = "YAML input") {
  const blocks = [];
  const documents = parseBoundedYamlDocuments(source, path);
  for (const document of documents) {
    if (document.errors.length) continue;
    blocks.push(...collectYamlProse(source, document.contents));
  }
  return blocks;
}
