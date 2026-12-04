import { expect, test } from "@jest/globals";
import extractYamlDocumentsProse from "../../../../../../src/checks/general/E-0.1.0.1.11/extract/yaml-prose/documents.mjs";

test("extracts prose from each YAML document", () => {
  expect(
    extractYamlDocumentsProse(
      'description: "First document."\n---\ndescription: "Second document."',
    ),
  ).toMatchObject([
    { text: "First document.", kind: "prose" },
    { text: "Second document.", kind: "prose" },
  ]);
});
test("enforces YAML limits before extracting specification prose", () => {
  const source = `description: "${"x".repeat(101)}"`;
  expect(() => extractYamlDocumentsProse(source, "specs/example.yaml")).toThrow(
    "specs/example.yaml line 1 has",
  );
  expect(() => extractYamlDocumentsProse(source, "docs/example.yaml")).toThrow(
    "docs/example.yaml line 1 has",
  );
});
test("skips malformed YAML documents", () => {
  expect(extractYamlDocumentsProse("description: [unclosed", "specs/example.yaml")).toEqual([]);
});
