import { expect, test } from "@jest/globals";
import repeatedPrefixes from "../../../../../src/checks/general/E-0.1.0.1.10/plan-source-prefix-moves/prefix-group.mjs";
test("ignores filename prefixes that appear only once", () => {
  expect(
    repeatedPrefixes([{ stem: "unique-prefix-file" }, { stem: "another-single-file" }]),
  ).toEqual([]);
});
