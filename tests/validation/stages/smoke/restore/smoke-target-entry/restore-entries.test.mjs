import { expect, jest, test } from "@jest/globals";
const restoreSmokeTargetEntry = jest.fn();
jest.unstable_mockModule(
  "../../../../../../src/validation/stages/smoke/restore/smoke-target-entry/entry.mjs",
  () => ({ default: restoreSmokeTargetEntry }),
);
const restoreSmokeTargetEntries = (
  await import("../../../../../../src/validation/stages/smoke/restore/smoke-target-entry/restore-entries.mjs")
).default;

test("restores entries in reverse order", async () => {
  restoreSmokeTargetEntry.mockReset().mockResolvedValue(undefined);
  const entries = [{ path: "first" }, { path: "second" }];
  await expect(
    restoreSmokeTargetEntries({ storage: "snapshot", entries }, {}),
  ).resolves.toBeUndefined();
  expect(restoreSmokeTargetEntry.mock.calls.map(([, entry]) => entry)).toEqual([
    entries[1],
    entries[0],
  ]);
});

test("continues after entry failures and reports every failed path", async () => {
  restoreSmokeTargetEntry.mockReset().mockImplementation(async (_state, entry) => {
    if (entry.path !== "restored") throw new Error(`${entry.path} denied`);
  });
  await expect(
    restoreSmokeTargetEntries(
      {
        storage: "snapshot",
        entries: [{ path: "first" }, { path: "restored" }, { path: "last" }],
      },
      {},
    ),
  ).rejects.toThrow(
    "Could not fully restore smoke target: last: last denied; first: first denied. Snapshots remain at snapshot.",
  );
  expect(restoreSmokeTargetEntry).toHaveBeenCalledTimes(3);
});
