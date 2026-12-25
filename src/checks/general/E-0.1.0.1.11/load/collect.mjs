import collectExactExamples from "./collect-exact-examples.mjs";

export default function collectYamlExamples(documents, exact) {
  for (const document of documents) {
    if (document.errors.length) continue;
    collectExactExamples(document.contents, exact);
  }
  return exact;
}
