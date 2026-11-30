import { expect, test } from "@jest/globals";
import findUnexpectedJestLineRecords from "../../../../../../../../src/validation/stages/jest/progress/find/unexpected/jest-lines/find-unexpected-jest-line-records.mjs";

test("ignores a trailing incomplete output fragment", () => {
  expect(findUnexpectedJestLineRecords("unexpected complete line\npartial…")).toEqual([
    { line: "unexpected complete line", suite: "unknown test suite" },
  ]);
});
test("allows Jest summaries, assertion markers, and harness timing lines", () => {
  expect(
    findUnexpectedJestLineRecords(
      "\u001b[32mPASS\u001b[39m tests/example.test.mjs\n\u001b[32m  ✓ works (1 ms)\u001b[39m\nTest Suites: 1 passed\nTests: 1 passed\nSnapshots: 0 passed\nTime: 0.1 s\nRan all test suites.\nCoverage summary\nFile | % Stmts\nAll files | 100\n[eliware-test-progress] start tests/example.test.mjs\n[eliware-test] Running suite\n[REDACTED] handles test (1 ms)",
    ),
  ).toEqual([]);
});
test("classifies Jest output, strips ANSI codes, and tracks active suites", () => {
  expect(
    findUnexpectedJestLineRecords(
      "\u001b[32mPASS\u001b[39m tests/a.test.mjs\napplication log\nTest Suites: 1 passed\n\u001b[36m[eliware-test-progress] start suite\u001b[39m\n[REDACTED] test name (1 ms)",
    ),
  ).toEqual([{ line: "application log", suite: "unknown test suite" }]);
});
test("ignores harness lines and only drops a truncated final fragment", () => {
  expect(
    findUnexpectedJestLineRecords(
      "[eliware-test-progress] done\n[eliware-test] Running\napplication…",
    ),
  ).toEqual([]);
  expect(findUnexpectedJestLineRecords("application…\ncomplete")).toEqual([
    { line: "application…", suite: "unknown test suite" },
    { line: "complete", suite: "unknown test suite" },
  ]);
});
test("returns unexpected lines with suite context and strips ANSI formatting", () => {
  expect(
    findUnexpectedJestLineRecords(
      "[eliware-test-progress] start tests/a.test.mjs\n\u001b[31mapplication log\u001b[39m\napplication log",
    ),
  ).toEqual([
    { line: "application log", suite: "tests/a.test.mjs" },
    { line: "application log", suite: "tests/a.test.mjs" },
  ]);
});
