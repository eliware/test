import { expect, jest, test } from "@jest/globals";
import refreshRepositoryEntries from "../../../../../../src/validation/shared/repository/create-repository/entry/refresh-entries.mjs";

test("returns a fresh snapshot or rediscovers after a revision change", async () => {
  const read = jest.fn(async () => []);
  read.getTrackedDirectories = () => ["/repo"];
  read.getRevision = () => 2;
  const rediscover = jest.fn(async () => ["new"]);
  await expect(
    refreshRepositoryEntries({
      snapshot: Promise.resolve(["old"]),
      readDirectoryCached: read,
      snapshotRevision: 2,
      rediscover,
      markStale: jest.fn(),
    }),
  ).resolves.toEqual(["old"]);
  read.getRevision = () => 3;
  await expect(
    refreshRepositoryEntries({
      snapshot: Promise.resolve(["old"]),
      readDirectoryCached: read,
      snapshotRevision: 2,
      rediscover,
      markStale: jest.fn(),
    }),
  ).resolves.toEqual(["new"]);
});

test("rediscovers after missing directories and marks other read errors stale", async () => {
  const read = jest
    .fn()
    .mockRejectedValueOnce(Object.assign(new Error("gone"), { code: "ENOENT" }));
  read.getTrackedDirectories = () => ["/gone"];
  read.getRevision = () => 0;
  read.forget = jest.fn();
  const rediscover = jest.fn(async () => []);
  await refreshRepositoryEntries({
    snapshot: Promise.resolve([]),
    readDirectoryCached: read,
    snapshotRevision: 0,
    rediscover,
    markStale: jest.fn(),
  });
  expect(read.forget).toHaveBeenCalledWith("/gone");
  read.mockRejectedValueOnce(Object.assign(new Error("denied"), { code: "EACCES" }));
  const markStale = jest.fn();
  await expect(
    refreshRepositoryEntries({
      snapshot: Promise.resolve([]),
      readDirectoryCached: read,
      snapshotRevision: 0,
      rediscover,
      markStale,
    }),
  ).rejects.toThrow("denied");
  expect(markStale).toHaveBeenCalledTimes(1);
});
