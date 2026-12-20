import cancellationStorage from "../../../../../src/validation/shared/process/run/cancellation.mjs";
import { EventEmitter } from "node:events";
import { expect, jest, test } from "@jest/globals";
const spawn = jest.fn();
const execFileSync = jest.fn();
jest.unstable_mockModule("node:child_process", () => ({
  spawn,
  execFileSync,
}));
const runChild = (await import("../../../../../src/validation/shared/process/run/child.mjs"))
  .default;
function fakeSpawn(output = {}) {
  return () => {
    const child = Object.assign(new EventEmitter(), {
      stdout: new EventEmitter(),
      stderr: new EventEmitter(),
    });
    queueMicrotask(() => {
      if (output.stdout) {
        for (let offset = 0; offset < output.stdout.length; offset += 100_000)
          child.stdout.emit("data", output.stdout.slice(offset, offset + 100_000));
      }
      if (output.stderr) child.stderr.emit("data", output.stderr);
      child.emit("close", 0, null);
    });
    return child;
  };
}
test("spawns a child and returns captured process output", async () => {
  const output = [];
  await expect(
    runChild("mock-cli", [], {
      spawnProcess: fakeSpawn({
        stdout: "ok",
        stderr: "err",
      }),
      onStdout: (value) => output.push(`out:${value}`),
      onStderr: (value) => output.push(`err:${value}`),
    }),
  ).resolves.toEqual({
    code: 0,
    signal: null,
    stdout: "ok",
    stderr: "err",
  });
  expect(output).toEqual(["out:ok", "err:err"]);
});
test("uses process defaults when options are omitted", async () => {
  spawn.mockImplementation(
    fakeSpawn({
      stdout: "default",
    }),
  );
  await expect(runChild("mock-cli", [])).resolves.toEqual(
    expect.objectContaining({
      code: 0,
      stdout: "default",
    }),
  );
  expect(spawn).toHaveBeenCalledTimes(1);
});
test("caps captured child output even when a larger limit is requested", async () => {
  const result = await runChild("mock-cli", [], {
    maxOutputLength: 2_000_000,
    spawnProcess: fakeSpawn({
      stdout: "x".repeat(1_100_000),
    }),
  });
  expect(result.stdout.length).toBeGreaterThan(0);
  expect(result.stdout.length).toBeLessThanOrEqual(1_000_000);
});
test("handles children without streams and ignores errors after close", async () => {
  const child = new EventEmitter();
  const result = runChild("ignored", [], {
    spawnProcess: () => child,
  });
  child.emit("close", 0, null);
  child.emit("error", new Error("late child error"));
  await expect(result).resolves.toEqual({
    code: 0,
    signal: null,
    stdout: "",
    stderr: "",
  });
});
test("forwards suite-end progress to the configured callback", async () => {
  const child = Object.assign(new EventEmitter(), {
    stdout: new EventEmitter(),
    stderr: new EventEmitter(),
  });
  const onSuiteEnd = jest.fn();
  const result = runChild("ignored", [], {
    spawnProcess: () => child,
    progressPattern: /progress/u,
    onProgress() {
      this.onSuiteEnd("tests/example.test.mjs");
    },
    onSuiteEnd,
  });
  child.stderr.emit("data", "progress\n");
  child.emit("close", 0, null);
  await expect(result).resolves.toMatchObject({
    code: 0,
  });
  expect(onSuiteEnd).toHaveBeenCalledWith("tests/example.test.mjs");
});
test("normalizes and redacts synchronous spawn failures before process setup", async () => {
  const createProgressTimeout = jest.fn();
  const environment = {
    API_TOKEN: "private-token-value",
  };
  let spawnOptions;
  const result = runChild("ignored", [], {
    env: environment,
    spawnProcess: (_command, _args, options) => {
      spawnOptions = options;
      throw new Error("spawn failed with private-token-value");
    },
    createProgressTimeout,
  });
  let error;
  try {
    await result;
  } catch (caught) {
    error = caught;
  }
  expect(error.message).toBe("spawn failed with [REDACTED]");
  expect(createProgressTimeout).not.toHaveBeenCalled();
  expect(spawnOptions.env).toEqual(environment);
  expect(spawnOptions.env).not.toBe(environment);
  expect(environment.API_TOKEN).toBe("private-token-value");
});
test("normalizes non-Error synchronous spawn failures", async () => {
  await expect(
    runChild("ignored", [], {
      spawnProcess: () => {
        throw "launch failed";
      },
    }),
  ).rejects.toThrow("launch failed");
  await expect(
    runChild("ignored", [], {
      spawnProcess: () => {
        throw new Error("");
      },
    }),
  ).rejects.toThrow("Child process could not be started.");
});
test("terminates a spawned child when progress-timeout setup fails", async () => {
  const child = Object.assign(new EventEmitter(), {
    kill: jest.fn(),
  });
  const terminateChild = jest.fn(() => true);
  const environment = {
    PATH: process.env.PATH,
  };
  await expect(
    runChild("ignored", [], {
      spawnProcess: () => child,
      env: environment,
      createProgressTimeout: () => {
        throw new Error("timeout setup failed");
      },
      terminateChild,
    }),
  ).rejects.toThrow("timeout setup failed");
  expect(terminateChild).toHaveBeenCalledWith(
    child,
    process.platform,
    process.kill,
    undefined,
    expect.objectContaining(environment),
    "SIGTERM",
  );
  expect(terminateChild.mock.calls[0][4]).not.toBe(environment);
  expect(child.kill).not.toHaveBeenCalled();
});
test("stops initialized timers when close-listener setup fails", async () => {
  const child = Object.assign(new EventEmitter(), {
    stdout: new EventEmitter(),
    stderr: new EventEmitter(),
  });
  const registerListener = child.on.bind(child);
  child.on = (event, listener) => {
    if (event === "close") throw new Error("close listener setup failed");
    return registerListener(event, listener);
  };
  const stop = jest.fn();
  await expect(
    runChild("ignored", [], {
      spawnProcess: () => child,
      createProgressTimeout: () => ({
        reset: jest.fn(),
        stop,
      }),
      terminateChild: () => true,
    }),
  ).rejects.toThrow("close listener setup failed");
  expect(stop).toHaveBeenCalled();
});

test("stops a child on cancellation and rejects new work", async () => {
  const controller = new AbortController();
  const state = { signal: controller.signal, unconfirmed: false };
  const child = Object.assign(new EventEmitter(), {
    stdout: new EventEmitter(),
    stderr: new EventEmitter(),
  });
  const terminateChild = jest.fn(() => {
    queueMicrotask(() => child.emit("close", null, "SIGTERM"));
    return true;
  });
  const result = cancellationStorage.run(state, () =>
    runChild("fixture", [], { spawnProcess: () => child, terminateChild }),
  );
  controller.abort();
  await expect(result).resolves.toMatchObject({ timedOut: true, terminationConfirmed: true });
  expect(terminateChild).toHaveBeenCalled();
  expect(state.unconfirmed).toBe(false);
  await expect(cancellationStorage.run(state, () => runChild("fixture", []))).rejects.toThrow(
    "cancelled",
  );
});

test("marks unconfirmed child termination for lock retention", async () => {
  jest.useFakeTimers();
  try {
    const controller = new AbortController();
    const state = { signal: controller.signal, unconfirmed: false };
    const child = Object.assign(new EventEmitter(), {
      stdout: new EventEmitter(),
      stderr: new EventEmitter(),
    });
    const result = cancellationStorage.run(state, () =>
      runChild("fixture", [], {
        spawnProcess: () => child,
        terminateChild: () => false,
        terminationGraceMs: 0,
        forceKillConfirmationMs: 0,
      }),
    );
    controller.abort();
    await jest.advanceTimersByTimeAsync(5);
    await expect(result).resolves.toMatchObject({ terminationConfirmed: false });
    expect(state.unconfirmed).toBe(true);
  } finally {
    jest.useRealTimers();
  }
});

test("handles cancellation during child setup", async () => {
  const controller = new AbortController();
  const child = Object.assign(new EventEmitter(), {
    stdout: new EventEmitter(),
    stderr: new EventEmitter(),
  });
  const terminateChild = () => {
    queueMicrotask(() => child.emit("close", null, "SIGTERM"));
    return true;
  };
  const result = cancellationStorage.run({ signal: controller.signal }, () =>
    runChild("fixture", [], {
      spawnProcess: () => {
        controller.abort();
        return child;
      },
      terminateChild,
    }),
  );
  await expect(result).resolves.toMatchObject({ terminationConfirmed: true });
});

test("routes progress timeouts to the active child", async () => {
  const child = Object.assign(new EventEmitter(), {
    stdout: new EventEmitter(),
    stderr: new EventEmitter(),
  });
  let timeout;
  const createProgressTimeout = ({ onTimeout }) => {
    timeout = onTimeout;
    return { reset() {}, stop() {} };
  };
  const result = runChild("fixture", [], {
    spawnProcess: () => child,
    createProgressTimeout,
    terminateChild: () => {
      queueMicrotask(() => child.emit("close", null, "SIGTERM"));
      return true;
    },
  });
  timeout();
  await expect(result).resolves.toMatchObject({ timedOut: true });
});
