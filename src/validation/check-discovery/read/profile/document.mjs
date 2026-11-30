import { readFileSync } from "node:fs";
import { join } from "node:path";
import parseBoundedYamlValue from "../../../shared/yaml/parse-bounded-yaml-documents/parse-bounded-yaml-value.mjs";

export default function readProfileDocument(directory, source) {
  const path = join(directory, source);
  return {
    source,
    document: parseBoundedYamlValue(readFileSync(path, "utf8"), path),
  };
}
