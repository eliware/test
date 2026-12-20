import { join } from "node:path";
import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";

const files = new Map();
const delay = jest.fn(async () => {});
jest.unstable_mockModule("node:timers/promises", () => ({ setTimeout: delay }));
const missing = () => Object.assign(new Error("missing"), { code: "ENOENT" });
const readFile = jest.fn(async (path) => {
  if (!files.has(path)) throw missing();
  return files.get(path);
});
const writeFile = jest.fn(async (path, value) => files.set(path, value));
const unlink = jest.fn(async (path) => files.delete(path));
const acquire = jest.fn(async (path, owner) => {
  files.set(path, JSON.stringify(owner));
  return { dev: 1, ino: 2 };
});
const release = jest.fn((path) => async () => files.delete(path));
const terminated = jest.fn(() => false);
jest.unstable_mockModule("node:fs/promises", () => ({ readFile, writeFile, unlink }));
jest.unstable_mockModule("../../src/cli/validation-lock/guard.mjs", () => ({
  default: async (_directory, action) => action(),
}));
jest.unstable_mockModule("../../src/cli/validation-lock/acquire.mjs", () => ({ default: acquire }));
jest.unstable_mockModule("../../src/cli/validation-lock/release.mjs", () => ({ default: release }));
jest.unstable_mockModule("../../src/cli/validation-lock/identify-host.mjs", () => ({
  default: async () => "local",
}));
jest.unstable_mockModule("../../src/cli/validation-lock/is-owner-terminated.mjs", () => ({
  default: terminated,
}));
const lock = (await import("../../src/cli/acquire-validation-lock.mjs")).default;
const directory = "shared";
const path = join(directory, "eliware-test.lock");

afterEach(() => jest.useRealTimers());
beforeEach(() => {
  jest.useFakeTimers();
  files.clear();
  jest.clearAllMocks();
  delay.mockReset().mockResolvedValue(undefined);
  terminated.mockReturnValue(false);
});

test("records ownership, refreshes the heartbeat and releases only its own lock", async () => {
  const finish = await lock(directory);
  const owner = JSON.parse(files.get(path));
  expect(owner).toMatchObject({ pid: process.pid, hostIdentity: "local" });
  expect(owner.lockId).toEqual(expect.any(String));
  await jest.advanceTimersByTimeAsync(15000);
  expect(writeFile).toHaveBeenCalled();
  await finish();
  expect(files.has(path)).toBe(false);
  jest.useRealTimers();
});

test("does not reclaim a remote or live owner", async () => {
  files.set(path, JSON.stringify({ pid: 123, heartbeatAt: "2000-01-01T00:00:00Z" }));
  await expect(lock(directory, { waitMs: 0 })).resolves.toBeNull();
  expect(unlink).not.toHaveBeenCalled();
  jest.useRealTimers();
});

test("reclaims only a verified terminated owner and preserves replacements", async () => {
  terminated.mockReturnValue(true);
  files.set(path, JSON.stringify({ pid: 123, heartbeatAt: "2000-01-01T00:00:00Z" }));
  const finish = await lock(directory);
  expect(unlink).toHaveBeenCalledWith(path);
  files.set(path, JSON.stringify({ lockId: "replacement" }));
  await finish();
  expect(files.has(path)).toBe(true);
  jest.useRealTimers();
});

test("retains the lock when child termination is uncertain", async () => {
  const finish = await lock(directory);
  await finish.retain();
  expect(JSON.parse(files.get(path)).recoveryRequired).toBe(true);
  terminated.mockReturnValue(true);
  await expect(lock(directory, { waitMs: 0 })).resolves.toBeNull();
  jest.useRealTimers();
});

test("reports heartbeat failures and leaves a replacement untouched", async () => {
  const onFailure = jest.fn();
  const finish = await lock(directory, { onFailure });
  files.set(path, JSON.stringify({ lockId: "replacement" }));
  await jest.advanceTimersByTimeAsync(15000);
  expect(onFailure).toHaveBeenCalled();
  await finish.retain();
  expect(JSON.parse(files.get(path)).lockId).toBe("replacement");
  jest.useRealTimers();
});

test("waits for a shared owner to release the lock", async () => {
  files.set(path, JSON.stringify({ pid: 123, heartbeatAt: new Date().toISOString() }));
  delay.mockImplementationOnce(async () => {
    files.delete(path);
  });
  const finish = await lock(directory, { waitMs: 1000 });
  expect(delay).toHaveBeenCalledWith(250);
  expect(finish).toEqual(expect.any(Function));
  await finish();
});

test("stops waiting when the run is cancelled", async () => {
  files.set(path, JSON.stringify({ pid: 123, heartbeatAt: new Date().toISOString() }));
  const controller = new AbortController();
  controller.abort();
  await expect(lock(directory, { waitMs: 1000, signal: controller.signal })).resolves.toBeNull();
});

test("handles missing locks and propagates storage errors during release", async () => {
  const finish = await lock(directory);
  files.delete(path);
  await expect(finish()).resolves.toBeUndefined();
  const second = await lock(directory);
  files.set(path, "invalid");
  await expect(second()).rejects.toThrow();
});

test("propagates invalid lock records without removing them", async () => {
  files.set(path, "invalid");
  await expect(lock(directory)).rejects.toThrow();
  expect(files.get(path)).toBe("invalid");
});

test("uses the bounded CI wait by default", async () => {
  const previous = process.env.GITHUB_ACTIONS;
  try {
    process.env.GITHUB_ACTIONS = "true";
    const finish = await lock(directory);
    await finish();
  } finally {
    if (previous === undefined) delete process.env.GITHUB_ACTIONS;
    else process.env.GITHUB_ACTIONS = previous;
  }
});

test("records local runs without a GitHub identity", async () => {
  const environment = process.env;
  try {
    process.env = {};
    const finish = await lock(directory);
    expect(JSON.parse(files.get(path)).run).toBeNull();
    await finish();
  } finally {
    process.env = environment;
  }
});
