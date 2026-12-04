import { expect, test } from "@jest/globals";
import formatSmokeCleanupFailure from "../../../../../src/validation/stages/smoke/finish-smoke-run/format-result.mjs";
import formatSmokeFinishResult from "../../../../../src/validation/stages/smoke/finish-smoke-run/format-result/format-smoke-finish-result.mjs";
test("formats successful restoration with and without cleanup details", () => {
  expect(formatSmokeFinishResult("Smoke passed.", undefined, "")).toBe(
    "Smoke passed. Previous target package state restored.",
  );
  expect(formatSmokeFinishResult("Smoke passed.", undefined, "Snapshot retained.")).toBe(
    "Smoke passed. Previous target package state restored. Snapshot retained.",
  );
});
test("formats restoration and cleanup failures", () => {
  expect(formatSmokeFinishResult("Smoke passed.", "target changed", "Snapshot retained.")).toBe(
    "Smoke passed. Target restoration failed: target changed. Snapshot retained.",
  );
  expect(formatSmokeCleanupFailure(new Error("cleanup denied"))).toBe(
    "Temporary smoke cleanup failed: cleanup denied.",
  );
});
