import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";
import {
  repositoryDirectoryCacheRoot as root,
  repositoryDirectoryMetadata as metadata,
} from "../../../../../../../test-fixtures/repository-directory-cache-fixtures.mjs";
import createRepositoryDirectoryReadCache from "../../../../../../../src/validation/shared/repository/create-repository/directory/read/cache.mjs";

test("deduplicates concurrent directory reads and reuses unchanged listings", async () => {
  const stat = jest.fn(async () => metadata(1n));
  const entries = [];
  const readDirectory = jest.fn(async () => entries);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat, "linux");
  const first = read("src");
  const concurrent = read(join(root, "src"));
  expect(concurrent).toBe(first);
  await expect(first).resolves.toBe(entries);
  await expect(read("src")).resolves.toBe(entries);
  expect(readDirectory).toHaveBeenCalledTimes(1);
  expect(readDirectory).toHaveBeenCalledWith(join(root, "src"), {
    withFileTypes: true,
  });
});
test("refreshes a directory listing when its on-disk version changes", async () => {
  const stat = jest
    .fn()
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(2n))
    .mockResolvedValueOnce(metadata(2n));
  const readDirectory = jest.fn().mockResolvedValueOnce(["old"]).mockResolvedValueOnce(["new"]);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat, "linux");
  await expect(read("src")).resolves.toEqual(["old"]);
  expect(read.getRevision()).toBe(0);
  await expect(read("src")).resolves.toEqual(["new"]);
  expect(stat).toHaveBeenCalledTimes(4);
  expect(read.getRevision()).toBe(1);
  expect(read.getTrackedDirectories()).toEqual([join(root, "src")]);
  expect(readDirectory).toHaveBeenCalledTimes(2);
});
test("refreshes the listing when metadata stays unchanged", async () => {
  const stat = jest.fn(async () => metadata(1n));
  const readDirectory = jest.fn().mockResolvedValueOnce(["old"]).mockResolvedValueOnce(["new"]);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat, "linux");
  await expect(read("src")).resolves.toEqual(["old"]);
  await expect(read("src", true)).resolves.toEqual(["new"]);
  expect(read.getRevision()).toBe(1);
  expect(readDirectory).toHaveBeenCalledTimes(2);
});
test("uses the filesystem stat function by default", async () => {
  const readDirectory = jest.fn().mockResolvedValue([]);
  const read = createRepositoryDirectoryReadCache(process.cwd(), readDirectory);
  await expect(read(process.cwd())).resolves.toEqual([]);
  expect(readDirectory).toHaveBeenCalledTimes(1);
});
