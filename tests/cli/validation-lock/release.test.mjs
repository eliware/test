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

test("uses default file methods when no adapter object is supplied", async () => {
  await expect(
    createValidationLockReleaser("/missing-validation-lock-parent/lock", "id", {})(),
  ).resolves.toBeUndefined();
});

test("keeps a lock with a different file identity", async () => {
  const unlink = jest.fn();
  await createValidationLockReleaser(
    "lock",
    "id",
    { dev: 1, ino: 2 },
    {
      readFile: async () => '{"lockId":"id"}',
      lstat: async () => ({ dev: 1, ino: 3 }),
      unlink,
    },
  )();
  expect(unlink).not.toHaveBeenCalled();
});

test("reports storage failures during release", async () => {
  const error = new Error("storage failed");
  await expect(
    createValidationLockReleaser(
      "lock",
      "id",
      {},
      {
        readFile: async () => {
          throw error;
        },
      },
    )(),
  ).rejects.toBe(error);
});
