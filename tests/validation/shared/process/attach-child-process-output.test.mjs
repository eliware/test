import { EventEmitter } from "node:events";
import { expect, jest, test } from "@jest/globals";
const attachChildProcessOutput = (
    await import("../../../../src/validation/shared/process/attach-child-process-output.mjs")
  ).default,
  terminateChildProcess = (
    await import("../../../../src/validation/shared/process/attach-child-process-output/terminate-child-process.mjs")
  ).default;

test("captures stream data and rejects stream errors after safe termination", () => {
  const child = { kill: jest.fn() };
  const stream = new EventEmitter();
  const output = { push: jest.fn() };
  const reject = jest.fn();
  attachChildProcessOutput(child, stream, "stdout", output, reject, () => false);
  stream.emit("data", "captured");
  const failure = new Error("stream failed");
  stream.emit("error", failure);
  expect(output.push).toHaveBeenCalledWith("stdout", "captured");
  expect(reject).toHaveBeenCalledWith(failure);
  expect(child.kill).toHaveBeenCalledTimes(1);
});

test("ignores stream data after the process settles", () => {
  const stream = new EventEmitter();
  const output = { push: jest.fn() };
  attachChildProcessOutput({}, stream, "stderr", output, jest.fn(), () => true);
  stream.emit("data", "late output");
  expect(output.push).not.toHaveBeenCalled();
});

test("keeps child errors when termination fails", () => {
  const child = {};
  Object.defineProperty(child, "kill", {
    get: () => {
      throw new Error("termination failed");
    },
  });
  expect(() => terminateChildProcess(child)).not.toThrow();
});

test("rejects stream errors when a child has no kill method", () => {
  const stream = new EventEmitter();
  const reject = jest.fn();
  attachChildProcessOutput({}, stream, "stdout", { push: jest.fn() }, reject, () => false);
  stream.emit("error", new Error("stream failed"));
  expect(reject).toHaveBeenCalledWith(expect.objectContaining({ message: "stream failed" }));
});
