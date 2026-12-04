import { beforeEach, expect, jest, test } from "@jest/globals";
const lstat = jest.fn();
const rm = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  lstat,
  rm,
}));
const finishSmokeRun = (
  await import("../../../../src/validation/stages/smoke/finish-smoke-run.mjs")
).default;
const base = {
  outcome: "Smoke passed.",
  state: {
    storage: "snapshot",
  },
  assertTargetIdentity: async () => {},
  restoreState: async () => {},
  tempRoot: "temporary",
  tempIdentity: {},
};
beforeEach(() => {
  lstat.mockReset().mockResolvedValue({
    dev: 1,
    ino: 2,
    isDirectory: () => true,
    isSymbolicLink: () => false,
  });
  rm.mockReset().mockResolvedValue(undefined);
});
test("restores prior state and appends cleanup diagnostics", async () => {
  const cleanup = jest.fn().mockResolvedValue("Temporary directory left untouched.");
  await expect(
    finishSmokeRun({
      ...base,
      cleanup,
    }),
  ).resolves.toBe(
    "Smoke passed. Previous target package state restored. Temporary directory left untouched.",
  );
  expect(cleanup).toHaveBeenCalledWith(
    "temporary",
    {},
    {
      preserve: false,
    },
  );
});
test("preserves the snapshot when identity verification prevents restoration", async () => {
  const cleanup = jest.fn().mockResolvedValue("Snapshot retained.");
  const result = await finishSmokeRun({
    ...base,
    assertTargetIdentity: async () => {
      throw new Error("target changed");
    },
    cleanup,
  });
  expect(result).toContain("Target restoration failed: target changed");
  expect(cleanup).toHaveBeenCalledWith(
    "temporary",
    {},
    {
      preserve: true,
    },
  );
});
test("preserves the temporary root when the snapshot is invalid", async () => {
  const restoreState = jest.fn();
  const cleanup = jest.fn().mockResolvedValue("");
  await expect(
    finishSmokeRun({
      ...base,
      state: {
        error: "snapshot failed",
      },
      restoreState,
      cleanup,
    }),
  ).resolves.toContain("Smoke passed. Target restoration failed: snapshot failed.");
  expect(restoreState).not.toHaveBeenCalled();
  expect(cleanup).toHaveBeenCalledWith(
    "temporary",
    {},
    {
      preserve: true,
    },
  );
});
test("reports cleanup rejection as a smoke failure result", async () => {
  await expect(
    finishSmokeRun({
      ...base,
      cleanup: async () => Promise.reject(new Error("cleanup denied")),
    }),
  ).resolves.toContain("Temporary smoke cleanup failed: cleanup denied.");
});
test("appends cleanup diagnostics after a successful restore", async () => {
  const cleanup = jest
    .fn()
    .mockResolvedValue("Temporary directory identity changed; left untouched.");
  await expect(
    finishSmokeRun({
      ...base,
      cleanup,
    }),
  ).resolves.toContain(
    "Smoke passed. Previous target package state restored. Temporary directory identity changed; left untouched.",
  );
});
test("returns the successful restore message when cleanup adds no diagnostics", async () => {
  await expect(
    finishSmokeRun({
      ...base,
      cleanup: async () => "",
    }),
  ).resolves.toBe("Smoke passed. Previous target package state restored.");
});
test("retains the default temporary directory when no snapshot exists", async () => {
  const tempRoot = "C:/temp/smoke";
  const tempIdentity = {
    dev: 1,
    ino: 2,
    isDirectory: () => true,
    isSymbolicLink: () => false,
  };
  const result = await finishSmokeRun({
    ...base,
    state: undefined,
    tempRoot,
    tempIdentity,
  });
  expect(result).toContain("Target recovery snapshot is unavailable.");
  expect(result).toContain(`Recovery data retained at ${tempRoot}.`);
  expect(rm).not.toHaveBeenCalled();
});
test("skips target restoration when workspace setup failed before capture", async () => {
  const assertTargetIdentity = jest.fn();
  const restoreState = jest.fn();
  const cleanup = jest.fn().mockResolvedValue("");
  await expect(
    finishSmokeRun({
      ...base,
      state: undefined,
      assertTargetIdentity,
      restoreState,
      cleanup,
      skipRestoration: true,
    }),
  ).resolves.toBe("Smoke passed.");
  expect(assertTargetIdentity).not.toHaveBeenCalled();
  expect(restoreState).not.toHaveBeenCalled();
  expect(cleanup).toHaveBeenCalledWith("temporary", {}, { preserve: false });
});
