import { expect, jest, test } from "@jest/globals";
import isOwnerTerminated from "../../../src/cli/validation-lock/is-owner-terminated.mjs";

test("requires a matching host and a confirmed missing process", () => {
  const gone = jest.fn(() => {
    throw Object.assign(new Error("gone"), { code: "ESRCH" });
  });
  const denied = jest.fn(() => {
    throw Object.assign(new Error("denied"), { code: "EPERM" });
  });
  const owner = { hostIdentity: "local", pid: 123 };
  expect(isOwnerTerminated(owner, null, gone)).toBe(false);
  expect(isOwnerTerminated(owner, "remote", gone)).toBe(false);
  expect(isOwnerTerminated({ ...owner, pid: 0 }, "local", gone)).toBe(false);
  expect(isOwnerTerminated(owner, "local", () => true)).toBe(false);
  expect(isOwnerTerminated(owner, "local", denied)).toBe(false);
  expect(isOwnerTerminated(owner, "local", gone)).toBe(true);
});

test("uses the process probe by default", () => {
  expect(isOwnerTerminated({ hostIdentity: "remote", pid: 1 }, "local")).toBe(false);
});
