import { expect, jest, test } from "@jest/globals";
import { terminateChild } from "../../../../../src/validation/shared/process/terminate/child.mjs";

test("uses the requested signal for process-group termination", () => {
  const killProcess = jest.fn();
  expect(terminateChild({ pid: 7, kill: jest.fn() }, killProcess, "SIGKILL")).toBe(true);
  expect(killProcess).toHaveBeenCalledWith(-7, "SIGKILL");
});

test("reports incomplete termination when no POSIX process group exists", () => {
  const kill = jest.fn();
  expect(terminateChild({ kill, pid: 0 })).toBe(false);
  expect(kill).toHaveBeenCalledWith("SIGTERM");
});

test("reports incomplete termination after direct signaling fallback", () => {
  const killProcess = jest.fn(() => {
    throw new Error("missing");
  });
  const child = { kill: jest.fn(), pid: 123 };
  expect(terminateChild(child, killProcess)).toBe(false);
  expect(killProcess).toHaveBeenCalledWith(-123, "SIGTERM");
  expect(child.kill).toHaveBeenCalledWith("SIGTERM");
});

test("reports failure when POSIX process-group and child signaling both fail", () => {
  const child = {
    kill: () => {
      throw new Error("child signal failed");
    },
    pid: 123,
  };
  const killProcess = () => {
    throw new Error("group signal failed");
  };

  expect(terminateChild(child, killProcess)).toBe(false);
});

test("returns false when the child is invalid or direct signaling fails", () => {
  expect(terminateChild(null)).toBe(false);
  expect(
    terminateChild({
      pid: 0,
      kill: () => {
        throw new Error("closed");
      },
    }),
  ).toBe(false);
});

test("uses the injected process killer", () => {
  const child = { pid: 7, kill: jest.fn() };
  const killProcess = jest.fn();
  expect(terminateChild(child, killProcess)).toBe(true);
  expect(killProcess).toHaveBeenCalledWith(-7, "SIGTERM");
});
