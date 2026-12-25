import { expect, test } from "@jest/globals";
import { parseDocument } from "yaml";
import collectYamlProse from "../../../../../../src/checks/general/E-0.1.0.1.11/extract/yaml-prose/collect-prose.mjs";
test("maps configured YAML scalars to prose blocks with source lines", () => {
  const source = [
    "directives:",
    "  - id: E-0.1.0.0.0",
    "    dos:",
    '      - "Use clear words."',
    "    description: This field is not prose here.",
    "    examples:",
    "      - description: Hidden example.",
    "description: A repository description.",
    "enabled: true",
  ].join("\n");
  const blocks = collectYamlProse(source, parseDocument(source).contents);
  expect(blocks.map(({ text, kind }) => ({ text, kind }))).toEqual([
    { text: "Use clear words.", kind: "directive" },
    { text: "This field is not prose here.", kind: "prose" },
    { text: "A repository description.", kind: "prose" },
  ]);
});
test("ignores prose inside top-level example trees", () => {
  const source = [
    "examples:",
    "  - description: Example prose.",
    "description: Maintained prose.",
  ].join("\n");
  expect(collectYamlProse(source, parseDocument(source).contents)).toEqual([
    { text: "Maintained prose.", line: 3, kind: "prose" },
  ]);
});
