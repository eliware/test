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
