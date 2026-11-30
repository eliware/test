import { expect, test } from "@jest/globals";
import { resolve } from "node:path";
import resolveSmokeTargetPath from "../../../../../src/validation/stages/smoke/validate/request-path.mjs";

test("resolves absolute and caller-relative consumer paths", () => {
  expect(resolveSmokeTargetPath("/repo", "/consumer")).toEqual({
    targetRoot: resolve("/consumer"),
  });
  expect(resolveSmokeTargetPath("/repo", "../consumer")).toEqual({
    targetRoot: resolve("/consumer"),
  });
});

test("rejects blank targets and paths within or above the source root", () => {
  expect(resolveSmokeTargetPath("/repo", " ")).toEqual({
    error: "Supply one existing consumer with --target <path>.",
  });
  expect(resolveSmokeTargetPath("/repo", "/repo/nested")).toEqual({
    error: "Smoke target must be a separate consumer repository.",
  });
  expect(resolveSmokeTargetPath("/repo", "/")).toEqual({
    error: "Smoke target must be a separate consumer repository.",
  });
});
