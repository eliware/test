import { expect, jest, test } from "@jest/globals";

const readFile = jest.fn();
const readlink = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readFile, readlink }));
const identifyLockHost = (await import("../../../src/cli/validation-lock/identify-host.mjs"))
  .default;

test("identifies a Linux process namespace when available", async () => {
  readFile.mockResolvedValue("boot");
  readlink.mockResolvedValue("pid:[123]");
  expect(await identifyLockHost("linux")).toContain(":boot:pid:[123]");
  expect(await identifyLockHost("win32")).toBeNull();
});

test("does not trust a host without a process namespace", async () => {
  readFile.mockRejectedValueOnce(new Error("unavailable"));
  await expect(identifyLockHost("linux")).resolves.toBeNull();
});

test("uses the current platform by default and rejects empty host information", async () => {
  readFile.mockResolvedValue("");
  readlink.mockResolvedValue("");
  await expect(identifyLockHost()).resolves.toBeNull();
  await expect(identifyLockHost("linux")).resolves.toBeNull();
});
