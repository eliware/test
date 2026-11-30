import { expect, jest, test } from "@jest/globals";
import readScopedEntryCache from "../../../../../../src/validation/shared/repository/create-repository/entry/scoped-entry-cache.mjs";

test("shares concurrent scoped discovery and clears its pending cache", async () => {
  const cache = new Map();
  let resolveDiscovery;
  const discover = jest.fn(
    () =>
      new Promise((resolve) => {
        resolveDiscovery = resolve;
      }),
  );
  const first = readScopedEntryCache(cache, "src", discover);
  const second = readScopedEntryCache(cache, "src", discover);
  expect(discover).toHaveBeenCalledTimes(1);
  resolveDiscovery(["src/file.mjs"]);
  await expect(Promise.all([first, second])).resolves.toEqual([["src/file.mjs"], ["src/file.mjs"]]);
  expect(cache.has("src")).toBe(false);
});

test("clears a failed scoped discovery", async () => {
  const cache = new Map();
  await expect(
    readScopedEntryCache(cache, "src", async () => {
      throw new Error("failed");
    }),
  ).rejects.toThrow("failed");
  expect(cache.has("src")).toBe(false);
});
