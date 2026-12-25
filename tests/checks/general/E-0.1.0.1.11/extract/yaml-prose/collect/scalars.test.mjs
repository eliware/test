import { expect, test } from "@jest/globals";
import { parseDocument } from "yaml";
import collectYamlScalarBlocks from "../../../../../../../src/checks/general/E-0.1.0.1.11/extract/yaml-prose/collect/scalars.mjs";
test("collects selected scalar blocks with their source lines", () => {
  const source = [
    "title: Ignore this field.",
    "details:",
    "  sentence: Keep this sentence.",
    "  enabled: true",
  ].join("\n");
  expect(
    collectYamlScalarBlocks(source, parseDocument(source).contents, (node, path) => {
      if (path.at(-1) === "sentence") return "prose";
    }),
  ).toEqual([{ text: "Keep this sentence.", line: 3, kind: "prose" }]);
});
