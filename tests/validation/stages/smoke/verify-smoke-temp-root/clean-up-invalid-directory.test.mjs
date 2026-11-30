import { expect, jest, test } from "@jest/globals";
import cleanUpInvalidSmokeTempDirectory from "../../../../../src/validation/stages/smoke/verify-smoke-temp-root/clean-up-invalid-directory.mjs";

test("removes an invalid directory and reports the original verification error", async () => {
  const remove = jest.fn();
  await expect(
    cleanUpInvalidSmokeTempDirectory("/repo/temp", new Error("invalid directory"), remove),
  ).resolves.toEqual({
    error:
      "Cannot verify temporary smoke directory. removed empty path /repo/temp: invalid directory",
  });
  expect(remove).toHaveBeenCalledWith("/repo/temp");
});

test("reports cleanup errors while preserving the temporary path", async () => {
  const remove = jest.fn().mockRejectedValue(new Error("access denied"));
  await expect(
    cleanUpInvalidSmokeTempDirectory("/repo/temp", new Error("invalid directory"), remove),
  ).resolves.toEqual({
    error: "Cannot verify temporary smoke directory. cleanup failed at /repo/temp: access denied",
  });
});

test("ignores a missing invalid path", async () => {
  const remove = jest
    .fn()
    .mockRejectedValue(Object.assign(new Error("missing"), { code: "ENOENT" }));
  await expect(
    cleanUpInvalidSmokeTempDirectory("/repo/temp", new Error("invalid directory"), remove),
  ).resolves.toEqual({
    error:
      "Cannot verify temporary smoke directory. removed empty path /repo/temp: invalid directory",
  });
});
