import { expect, jest, test } from "@jest/globals";
import acquireValidationLockFile from "../../../src/cli/validation-lock/acquire.mjs";

test("creates the lock and returns its file identity", async () => {
  const identity = { dev: 1, ino: 2 };
  const file = {
    writeFile: jest.fn(),
    stat: jest.fn().mockResolvedValue(identity),
    close: jest.fn(),
  };
  const open = jest.fn().mockResolvedValue(file);
  await expect(
    acquireValidationLockFile("/repo/eliware-test.lock", { lockId: "id" }, { open }),
  ).resolves.toBe(identity);
  expect(file.writeFile).toHaveBeenCalledWith('{"lockId":"id"}');
  expect(file.close).toHaveBeenCalled();
});

test("returns null when a lock already exists", async () => {
  const open = jest.fn().mockRejectedValue(Object.assign(new Error("exists"), { code: "EEXIST" }));
  await expect(
    acquireValidationLockFile("/repo/eliware-test.lock", {}, { open }),
  ).resolves.toBeNull();
});

test("uses default file methods when no adapter object is supplied", async () => {
  await expect(
    acquireValidationLockFile("/missing-validation-lock-parent/lock", {}),
  ).rejects.toMatchObject({
    code: "ENOENT",
  });
});

test("propagates open failures other than an existing lock", async () => {
  const failure = new Error("storage unavailable");
  await expect(
    acquireValidationLockFile(
      "lock",
      {},
      {
        open: async () => {
          throw failure;
        },
      },
    ),
  ).rejects.toBe(failure);
});

test.each([
  { closeFails: false, removeFails: false, expected: "write failed" },
  { closeFails: true, removeFails: false, expected: "cleanup failed" },
  { closeFails: false, removeFails: true, expected: "unfinished lock" },
])("cleans up failed metadata writes", async ({ closeFails, removeFails, expected }) => {
  const close = jest.fn(async () => {
    if (closeFails) throw new Error("close failed");
  });
  const unlink = jest.fn(async () => {
    if (removeFails) throw new Error("remove failed");
  });
  const file = {
    writeFile: async () => {
      throw new Error("write failed");
    },
    close,
  };
  await expect(
    acquireValidationLockFile("lock", {}, { open: async () => file, unlink }),
  ).rejects.toThrow(expected);
  expect(close).toHaveBeenCalled();
  expect(unlink).toHaveBeenCalledWith("lock");
});

test.each([false, true])("handles close failure after writing metadata", async (removeFails) => {
  const file = {
    writeFile: async () => {},
    stat: async () => ({ dev: 1, ino: 2 }),
    close: async () => {
      throw new Error("close failed");
    },
  };
  const unlink = jest.fn(async () => {
    if (removeFails) throw new Error("remove failed");
  });
  await expect(
    acquireValidationLockFile("lock", {}, { open: async () => file, unlink }),
  ).rejects.toThrow(removeFails ? "stale lock" : "close failed");
});
