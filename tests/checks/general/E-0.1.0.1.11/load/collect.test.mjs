import { expect, test } from "@jest/globals";
import { parseAllDocuments } from "yaml";
import collectYamlExamples from "../../../../../src/checks/general/E-0.1.0.1.11/load/collect.mjs";

test("collects exact examples and skips documents with parse errors", () => {
  const documents = [
    { errors: [new Error("invalid")], contents: null },
    ...parseAllDocuments('examples: ["Keep this exact sentence."]'),
  ];
  const exact = new Set();
  expect(collectYamlExamples(documents, exact)).toBe(exact);
  expect(exact).toEqual(new Set(["keep this exact sentence"]));
});
