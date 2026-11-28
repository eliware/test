import { expect, test } from "@jest/globals";
import escapesRepositoryRoot from "../../../../../../src/checks/general/E-0.1.0.1.4/resolve/local-reference/escapes-repository-root.mjs";

test("recognizes parent traversal and absolute paths", () => {
  expect(escapesRepositoryRoot("../outside.md")).toBe(true);
  expect(escapesRepositoryRoot("C:/outside.md")).toBe(true);
  expect(escapesRepositoryRoot("docs/guide.md")).toBe(false);
});
