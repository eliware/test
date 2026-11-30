import { expect, jest, test } from "@jest/globals";
import checkSmokeTargetSafety from "../../../../../src/validation/stages/smoke/restore/check-smoke-target-safety.mjs";

test("skips package-parent checks outside a configured node_modules target", async () => {
  await expect(
    checkSmokeTargetSafety({}, { path: "outside/file" }, { lstat: jest.fn() }),
  ).resolves.toBeUndefined();
});
