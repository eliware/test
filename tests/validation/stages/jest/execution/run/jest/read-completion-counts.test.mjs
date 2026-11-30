import { expect, test } from "@jest/globals";
import readJestCompletionCounts from "../../../../../../../src/validation/stages/jest/execution/run/jest/read-completion-counts.mjs";

test("reads run completion counts and ignores unrelated or invalid events", () => {
  expect(
    readJestCompletionCounts(
      'ordinary\n[eliware-test-progress] {bad}\n[eliware-test-progress] {"event":"start"}\n[eliware-test-progress] {"event":"run-complete","testSuites":2,"tests":8}',
    ),
  ).toEqual({ testSuites: 2, tests: 8 });
  expect(readJestCompletionCounts("ordinary output")).toBeNull();
});
