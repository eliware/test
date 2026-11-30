import { expect, test } from "@jest/globals";
import findUnexpectedJestLines from "../../../../../../../src/validation/stages/jest/progress/find/unexpected/jest-lines.mjs";

test("returns line strings from unexpected output records", () => {
  expect(findUnexpectedJestLines("application log\nTest Suites: 1 passed\n")).toEqual([
    "application log",
  ]);
});

test("returns an empty list when the output contains only recognized lines", () => {
  expect(findUnexpectedJestLines("PASS tests/example.test.mjs\nTests: 1 passed\n")).toEqual([]);
});
