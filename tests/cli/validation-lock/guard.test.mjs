import { expect, jest, test } from "@jest/globals";

const mkdir = jest.fn();
const rmdir = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ mkdir, rmdir }));
const withGuard = (await import("../../../src/cli/validation-lock/guard.mjs")).default;

test("serializes an action and removes the guard after success or failure", async () => {
  await expect(withGuard("shared", async () => 42)).resolves.toBe(42);
  expect(mkdir).toHaveBeenCalledWith("shared/eliware-test.lock.guard");
  await expect(
    withGuard("shared", async () => {
      throw new Error("failed");
    }),
  ).rejects.toThrow("failed");
  expect(rmdir).toHaveBeenCalledTimes(2);
});

test("fails safely when the guard is unavailable", async () => {
  mkdir.mockRejectedValueOnce(Object.assign(new Error("exists"), { code: "EEXIST" }));
  await expect(withGuard("shared", async () => {}, 0)).rejects.toThrow("manual recovery");
  mkdir.mockRejectedValueOnce(new Error("storage failed"));
  await expect(withGuard("shared", async () => {})).rejects.toThrow("storage failed");
});

test("waits for a short guard operation", async () => {
  jest.useFakeTimers();
  try {
    mkdir.mockRejectedValueOnce(Object.assign(new Error("exists"), { code: "EEXIST" }));
    const result = withGuard("shared", async () => 42);
    await jest.advanceTimersByTimeAsync(25);
    await expect(result).resolves.toBe(42);
  } finally {
    jest.useRealTimers();
  }
});
