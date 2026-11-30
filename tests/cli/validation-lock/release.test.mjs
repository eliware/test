import { expect, jest, test } from "@jest/globals";
import createValidationLockReleaser from "../../../src/cli/validation-lock/release.mjs";

test("removes the lock when its ID and file identity still match", async () => {
  const unlink = jest.fn();
  const release = createValidationLockReleaser(
    "/repo/eliware-test.lock",
    "id",
    { dev: 1, ino: 2 },
    {
      readFile: async () => '{"lockId":"id"}',
      lstat: async () => ({ dev: 1, ino: 2 }),
      unlink,
    },
  );
  await release();
  expect(unlink).toHaveBeenCalledWith("/repo/eliware-test.lock");
});

test("keeps a replacement lock with a different ID", async () => {
  const unlink = jest.fn();
  const release = createValidationLockReleaser(
    "/repo/eliware-test.lock",
    "id",
    { dev: 1, ino: 2 },
    { readFile: async () => '{"lockId":"replacement"}', unlink },
  );
  await release();
  expect(unlink).not.toHaveBeenCalled();
});

test("uses default file operations when no operation object is supplied", async () => {
  await expect(
    createValidationLockReleaser("/missing-validation-lock-parent/lock", "id", {})(),
  ).resolves.toBeUndefined();
});
