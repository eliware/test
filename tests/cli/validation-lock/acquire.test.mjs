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

test("uses default file operations when no operation object is supplied", async () => {
  await expect(
    acquireValidationLockFile("/missing-validation-lock-parent/lock", {}),
  ).rejects.toMatchObject({
    code: "ENOENT",
  });
});
