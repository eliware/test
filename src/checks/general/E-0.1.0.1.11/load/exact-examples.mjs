import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import findYamlExampleFiles from "./files.mjs";
import loadYamlDocuments from "./documents.mjs";
import collectYamlExamples from "./collect.mjs";
const conventionsPath = fileURLToPath(new URL("../../../../../specs/conventions", import.meta.url));
export default async function loadExactExamples(options, defaults) {
  const settings = options ?? {};
  const fallback = defaults ?? {
    list: readdir,
    read: readFile,
    root: conventionsPath,
  };
  const directory = settings.root ?? fallback.root;
  const list = settings.list ?? fallback.list;
  const read = settings.read ?? fallback.read;
  const files = await findYamlExampleFiles(directory, list);
  const exact = new Set();
  for (const path of files) collectYamlExamples(await loadYamlDocuments(path, read), exact);
  return exact;
}
