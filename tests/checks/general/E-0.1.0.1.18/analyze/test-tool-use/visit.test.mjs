import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import visitTestToolUse from "../../../../../../src/checks/general/E-0.1.0.1.18/analyze/test-tool-use/visit.mjs";
test("uses caller-supplied aliases during command analysis", () => {
  const program = parse('launch("node", ["--test"]);', {
    sourceType: "unambiguous",
  }).program;
  expect(visitTestToolUse(program, new Map(), new Set(["launch"]), false)).toBe(true);
});
