import { expect, test } from "@jest/globals";
import findCoverageGaps from "../../../../../../src/validation/stages/jest/progress/format-jest-coverage-failure/gaps.mjs";

test("finds gaps in coverage maps", () => {
  expect(findCoverageGaps({})).toEqual({
    statements: [],
    lines: [],
    branches: [],
    functions: [],
  });
  const data = {
    statementMap: { 0: { start: { line: 2 } }, 1: { line: 3 } },
    s: { 0: 0, 1: 1 },
    branchMap: { 0: { type: "if", line: 4, locations: [{ line: 4 }, { line: 5 }] } },
    b: { 0: [0, 1] },
    fnMap: { 0: { name: "sample", loc: { start: { line: 6 } } } },
    f: { 0: 0 },
  };
  expect(findCoverageGaps(data)).toEqual({
    statements: ["statement 0 at line 2"],
    lines: [2],
    branches: ["line 4, if path 1"],
    functions: ["sample at line 6"],
  });
});
