import { expect, test } from "@jest/globals";
import isPathOutsideRoot from "../../../../../../src/checks/general/E-0.1.0.1.4/resolve/local-reference/is-path-outside-root.mjs";

test("checks resolved paths against the repository root", () => {
  expect(isPathOutsideRoot("C:/repo", "C:/repo/docs/guide.md")).toBe(false);
  expect(isPathOutsideRoot("C:/repo", "C:/outside.md")).toBe(true);
});
