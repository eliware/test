import { expect, test } from "@jest/globals";
import adjustRedactedStreamBoundary from "../../../../../../src/validation/shared/output/redaction/stream/boundary.mjs";
test("removes match ends that cross the selected boundary", () => {
  const matchEnds = [undefined, 7, undefined, 5];
  adjustRedactedStreamBoundary(matchEnds, 4, undefined, "abcdefg");
  expect(matchEnds).toEqual([undefined, 7]);
});
test("handles an absent match list", () => {
  expect(adjustRedactedStreamBoundary(undefined, 1, undefined, "abc")).toBe(1);
});

test("moves the boundary past every overlapping match", () => {
  const ends = [4, undefined, 6, undefined, 8];
  expect(adjustRedactedStreamBoundary(ends, 7, undefined, "abcdefghijk")).toBe(0);
  expect(ends).toEqual([4]);
});
test("moves a boundary before a surrogate pair and checks earlier matches", () => {
  const ends = [3];
  expect(adjustRedactedStreamBoundary(ends, 2, undefined, "a😀z")).toBe(0);
});
