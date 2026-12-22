import { expect, test } from "@jest/globals";
import { resolve } from "node:path";
import resolveRepositoryRoot from "../../../../../src/validation/shared/repository/create-repository/resolve-root.mjs";

test("normalizes a relative repository root", () => {
  expect(resolveRepositoryRoot("relative-repository")).toBe(resolve("relative-repository"));
});

test.each([undefined, null, "", "  ", 7])("rejects invalid repository root %p", (root) => {
  expect(() => resolveRepositoryRoot(root)).toThrow(
    "Repository inventory root must be a non-empty path string.",
  );
});
test("rejects a foreign repository root", () => {
  expect(() => resolveRepositoryRoot("C:/repo")).toThrow(
    "Repository inventory roots must use Linux paths.",
  );
});

test("keeps an absolute Linux root", () => {
  expect(resolveRepositoryRoot("/repo")).toBe("/repo");
});
