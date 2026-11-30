import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import readProfileDocument from "./document.mjs";
const profileDocument = /^(?<profile>[a-z0-9-]+)-(?:semantic|deterministic)\.yaml$/u;
export default function readProfileDocuments(directory) {
  const path = directory instanceof URL ? fileURLToPath(directory) : directory;
  return readdirSync(path, {
    withFileTypes: true,
  })
    .filter((entry) => entry.isFile() && profileDocument.test(entry.name))
    .map((entry) => readProfileDocument(path, entry.name))
    .sort((left, right) => left.source.localeCompare(right.source));
}
