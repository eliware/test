import { expect, test } from "@jest/globals";
import hasDirectoryEntriesChanged from "../../../../../../../src/validation/shared/repository/create-repository/directory/read/entries-changed.mjs";

test("detects missing entries and different entry counts", () => {
  expect(hasDirectoryEntriesChanged(undefined, [])).toBe(true);
  expect(hasDirectoryEntriesChanged(["a"], [])).toBe(true);
});

test("compares names and directory entry types", () => {
  const file = { name: "a", isFile: () => true };
  const directory = { name: "a", isDirectory: () => true };
  expect(hasDirectoryEntriesChanged(["a"], ["a"])).toBe(false);
  expect(hasDirectoryEntriesChanged([file], [file])).toBe(false);
  expect(hasDirectoryEntriesChanged([file], [directory])).toBe(true);
  expect(hasDirectoryEntriesChanged(["a"], ["b"])).toBe(true);
  expect(hasDirectoryEntriesChanged([null], [null])).toBe(false);
});
