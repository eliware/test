import { expect, test } from "@jest/globals";
import hasProhibitedYamlCommandReferences from "../../../../../../../src/checks/general/E-0.1.0.1.18/validate/test-tool-references/yaml/command-references.mjs";
test("checks YAML commands and ignores unrelated command text", () => {
  expect(hasProhibitedYamlCommandReferences("steps:\n  - run: vitest run")).toBe(true);
  expect(hasProhibitedYamlCommandReferences("steps:\n  - run: npm test")).toBe(false);
  expect(hasProhibitedYamlCommandReferences("steps:\n  - run: jest", true)).toBe(false);
});
