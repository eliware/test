import { parseAllDocuments } from "yaml";

export default async function loadYamlDocuments(path, read) {
  try {
    return parseAllDocuments(await read(path, "utf8"));
  } catch {
    return [];
  }
}
