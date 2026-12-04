import { expect, test } from "@jest/globals";
import { platform } from "node:os";
import { posix, resolve, win32 } from "node:path";
import resolveRepositoryRoot from "../../../../../src/validation/shared/repository/create-repository/resolve-root.mjs";

test("normalizes a relative repository root", () => {
  expect(resolveRepositoryRoot("relative-repository")).toBe(resolve("relative-repository"));
});

test("uses POSIX path rules for a simulated non-Windows host", () => {
  expect(resolveRepositoryRoot("relative-repository", "linux")).toBe(
    posix.resolve("relative-repository"),
  );
});

test.each([
  String.raw`C:\workspace\repo`,
  String.raw`\\server\share\repo`,
  String.raw`\\?\C:\workspace\repo`,
  String.raw`\\.\C:\workspace\repo`,
])("handles Windows absolute repository root %s only on Windows hosts", (root) => {
  if (platform() !== "win32") {
    expect(() => resolveRepositoryRoot(root)).toThrow(
      "Windows repository inventory roots require a Windows host.",
    );
    return;
  }
  expect(resolveRepositoryRoot(root)).toBe(root);
});

test("rejects Windows roots for a simulated non-Windows host", () => {
  const root = String.raw`C:\workspace\repo`;
  expect(() => resolveRepositoryRoot(root, "linux")).toThrow(
    "Windows repository inventory roots require a Windows host.",
  );
  expect(resolveRepositoryRoot(root, "win32")).toBe(win32.normalize(root));
});

test.each([undefined, null, "", "  ", 7])("rejects invalid repository root %p", (root) => {
  expect(() => resolveRepositoryRoot(root)).toThrow(
    "Repository inventory root must be a non-empty path string.",
  );
});
