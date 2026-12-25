import { expect, jest, test } from "@jest/globals";
import {
  repositoryDirectoryCacheRoot as root,
  repositoryDirectoryMetadata as metadata,
} from "../../../../../../../../test-fixtures/repository-directory-cache-fixtures.mjs";
import createRepositoryDirectoryReadCache from "../../../../../../../../src/validation/shared/repository/create-repository/directory/read/cache.mjs";
import { verifyDirectoryCacheBirthtimeRefresh } from "../../../../../../../../test-fixtures/verify-directory-cache-birthtime.mjs";
test("keeps the revision when a forced listing has the same entry types", async () => {
  const entry = {
    name: "stable.mjs",
    isFile: () => true,
  };
  const stat = jest.fn(async () => metadata(1n));
  const readDirectory = jest.fn().mockResolvedValueOnce([entry]).mockResolvedValueOnce([entry]);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat, "linux");
  await read("src");
  await expect(read("src", true)).resolves.toEqual([entry]);
  expect(read.getRevision()).toBe(0);
});
test("detects a changed directory entry count with unchanged metadata", async () => {
  const stat = jest.fn(async () => metadata(1n));
  const readDirectory = jest
    .fn()
    .mockResolvedValueOnce(["old"])
    .mockResolvedValueOnce(["new", "extra"]);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat, "linux");
  await read("src");
  await expect(read("src", true)).resolves.toEqual(["new", "extra"]);
  expect(read.getRevision()).toBe(1);
});
test("uses one stat call to validate an unchanged cached listing", async () => {
  const stat = jest.fn(async () => metadata(1n));
  const readDirectory = jest.fn().mockResolvedValue([]);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat, "linux");
  await read("src");
  stat.mockClear();
  await read("src");
  expect(stat).toHaveBeenCalledTimes(1);
  expect(readDirectory).toHaveBeenCalledTimes(1);
});
test("retries a directory read after a transient change", async () => {
  const stat = jest
    .fn()
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(2n))
    .mockResolvedValueOnce(metadata(2n))
    .mockResolvedValueOnce(metadata(2n));
  const readDirectory = jest
    .fn()
    .mockResolvedValueOnce(["possibly-incomplete"])
    .mockResolvedValueOnce(["stable"]);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat);
  await expect(read("src")).resolves.toEqual(["stable"]);
  expect(stat).toHaveBeenCalledTimes(4);
  expect(readDirectory).toHaveBeenCalledTimes(2);
});
test("rejects a listing after repeated directory changes", async () => {
  const stat = jest
    .fn()
    .mockResolvedValueOnce(metadata(1n))
    .mockResolvedValueOnce(metadata(2n))
    .mockResolvedValueOnce(metadata(2n))
    .mockResolvedValueOnce(metadata(3n));
  const readDirectory = jest.fn().mockResolvedValue(["possibly-incomplete"]);
  const read = createRepositoryDirectoryReadCache(root, readDirectory, stat);
  await expect(read("src")).rejects.toThrow("Directory changed while reading repository entries");
  expect(readDirectory).toHaveBeenCalledTimes(2);
});
test("refreshes a recreated directory when its birth time changes", async () => {
  const { read, readDirectory } = await verifyDirectoryCacheBirthtimeRefresh(jest);
  await expect(read("src")).resolves.toEqual(["old"]);
  await expect(read("src")).resolves.toEqual(["new"]);
  expect(readDirectory).toHaveBeenCalledTimes(2);
});
