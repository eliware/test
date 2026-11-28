import { expect, test } from "@jest/globals";
import adjustRedactedStreamBoundary from "../../../../../../src/validation/shared/output/redaction/stream/boundary.mjs";
test("moves a safe boundary before an overlapping match", () => {
  const matchEnds = [undefined, 7, undefined, 5];
  expect(adjustRedactedStreamBoundary(matchEnds, 4, undefined, "abcdefg")).toBe(1);
  expect(matchEnds).toHaveLength(2);
});
test("keeps the boundary when no match crosses it", () => {
  expect(adjustRedactedStreamBoundary([undefined, 2], 3, undefined, "abcd")).toBe(3);
});
