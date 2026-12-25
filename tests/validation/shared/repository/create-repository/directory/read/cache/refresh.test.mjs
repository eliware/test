import { expect, jest, test } from "@jest/globals";
import {
  repositoryDirectoryCacheRoot as root,
  repositoryDirectoryMetadata as metadata,
} from "../../../../../../../../test-fixtures/repository-directory-cache-fixtures.mjs";
import createRepositoryDirectoryReadCache from "../../../../../../../../src/validation/shared/repository/create-repository/directory/read/cache.mjs";

test("drops a failed listing so a later read can retry", async () => {
  const stat = jest
    .fn()
    .mockRejectedValueOnce(new Error("stat denied"))
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(1n));
  const readDirectory = jest.fn().mockResolvedValue(["entry"]);
  const read = createRepositoryDirectoryReadCache("/repo", readDirectory, stat);
  await expect(read("src")).rejects.toThrow("stat denied");
  await expect(read("src")).resolves.toEqual(["entry"]);
  expect(readDirectory).toHaveBeenCalledTimes(1);
  read.forget("missing");
  expect(read.getRevision()).toBe(0);
  read.forget("src");
  expect(read.getRevision()).toBe(1);
  expect(read.getTrackedDirectories()).toEqual([]);
});
test("preserves the last successful listing when a forced refresh fails", async () => {
  const stat = jest
    .fn()
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(2n))
    .mockResolvedValueOnce(metadata(3n))
    .mockResolvedValueOnce(metadata(3n))
    .mockResolvedValueOnce(metadata(3n))
    .mockResolvedValueOnce(metadata(3n));
  let rejectRefresh;
  let markRefreshStarted;
  const refreshStarted = new Promise((resolve) => (markRefreshStarted = resolve));
  const readDirectory = jest
    .fn()
    .mockResolvedValueOnce(["stable"])
    .mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          rejectRefresh = reject;
          markRefreshStarted();
        }),
    )
    .mockResolvedValueOnce(["refreshed"]);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat, "linux");
  await expect(read("src")).resolves.toEqual(["stable"]);
  const refresh = read("src", true);
  await refreshStarted;
  const concurrentRefresh = read("src", true);
  rejectRefresh(new Error("refresh failed"));
  await expect(refresh).rejects.toThrow("refresh failed");
  await expect(concurrentRefresh).resolves.toEqual(["refreshed"]);
  await expect(read("src")).resolves.toEqual(["refreshed"]);
  expect(readDirectory).toHaveBeenCalledTimes(3);
});
test("waits for a pending listing before a forced refresh", async () => {
  const stat = jest
    .fn()
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(2n))
    .mockResolvedValueOnce(metadata(2n));
  let releaseRead;
  let markStarted;
  const readStarted = new Promise((resolve) => (markStarted = resolve));
  const readDirectory = jest
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          releaseRead = resolve;
          markStarted();
        }),
    )
    .mockResolvedValueOnce(["fresh"]);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat, "linux");
  const initial = read("src");
  await readStarted;
  const refresh = read("src", true);
  releaseRead(["initial"]);
  await expect(initial).resolves.toEqual(["initial"]);
  await expect(refresh).resolves.toEqual(["fresh"]);
  expect(readDirectory).toHaveBeenCalledTimes(2);
});
test("retries a forced refresh after a pending stat fails", async () => {
  const stat = jest
    .fn()
    .mockRejectedValueOnce(new Error("temporary stat failure"))
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(1n));
  const readDirectory = jest.fn().mockResolvedValue(["retried"]);
  let rejectStat;
  const initialStatStarted = new Promise((resolve) => (rejectStat = resolve));
  const delayedStat = jest.fn(
    () =>
      new Promise((resolve, reject) => {
        stat().then(resolve, reject);
        rejectStat();
      }),
  );
  const read = createRepositoryDirectoryReadCache(root, readDirectory, delayedStat, "linux");
  const initial = read("src");
  await initialStatStarted;
  const refresh = read("src", true);
  await expect(initial).rejects.toThrow("temporary stat failure");
  await expect(refresh).resolves.toEqual(["retried"]);
});
