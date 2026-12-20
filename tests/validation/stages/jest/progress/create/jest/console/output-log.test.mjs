import { expect, jest, test } from "@jest/globals";
import createJestConsoleOutputLog from "../../../../../../../../src/validation/stages/jest/progress/create/jest/console/output-log.mjs";
function makeLog(options = {}) {
  const files = new Map();
  const append = jest.fn((path, text) => files.set(path, `${files.get(path) ?? ""}${text}`));
  const replace = jest.fn((path, text) => files.set(path, text));
  return {
    files,
    append,
    replace,
    log: createJestConsoleOutputLog("coverage/jest.log", {
      append,
      replace,
      ...options,
    }),
  };
}
test("streams output while Jest runs and redacts secrets after close", () => {
  const { files, log } = makeLog();
  log.start();
  log.append("stdout", "");
  log.append("stdout", "token-");
  log.append("stdout", "value");
  log.append("stderr", "warning");
  expect(files.get("coverage/jest.log")).toBe("token-valuewarning");
  expect(log.finish(["token-value"])).toEqual({
    redacted: true,
    redactionKinds: ["environment secret"],
    writeError: false,
  });
  expect(files.get("coverage/jest.log")).toBe("[REDACTED]warning");
});
test("reports secret redaction when the secret appears only in stderr", () => {
  const { files, log } = makeLog();
  log.start();
  log.append("stderr", "private-token");
  expect(log.finish(["private-token"])).toEqual({
    redacted: true,
    redactionKinds: ["environment secret"],
    writeError: false,
  });
  expect(files.get("coverage/jest.log")).toBe("[REDACTED]");
});
test("removes harness progress records from the final natural Jest log", () => {
  const { files, log } = makeLog();
  log.start();
  log.append("stdout", "PASS tests/example.test.mjs\n");
  log.append("stderr", '[eliware-test-progress] {"event":"start"}\n');
  log.append("stdout", "Tests: 1 passed\n");
  expect(files.get("coverage/jest.log")).not.toContain("eliware-test-progress");
  log.finish();
  log.append("stderr", '[eliware-test-progress] {"event":"run-complete"}\n');
  expect(files.get("coverage/jest.log")).toBe("PASS tests/example.test.mjs\nTests: 1 passed\n");
});
test("caps saved output and skips later chunks", () => {
  const { files, log } = makeLog({
    maxLength: 3,
  });
  log.start();
  log.append("stdout", "1234");
  log.append("stderr", "later");
  expect(log.finish()).toEqual({
    redacted: false,
    redactionKinds: [],
    writeError: false,
  });
  expect(files.get("coverage/jest.log")).toContain("123");
  expect(files.get("coverage/jest.log")).toContain("output was truncated");
});
test("ignores invalid output streams", () => {
  const { append, log } = makeLog();
  log.start();
  log.append("unknown", "text");
  expect(log.finish()).toEqual({
    redacted: false,
    redactionKinds: [],
    writeError: false,
  });
  expect(append).not.toHaveBeenCalled();
});
test("allows output capture without a path or options", () => {
  const log = createJestConsoleOutputLog(null);
  log.start();
  log.append("stdout", "text");
  expect(log.finish()).toEqual({
    redacted: false,
    redactionKinds: [],
    writeError: false,
  });
});
test("reports stream write failures and retains a safe plain-text log", () => {
  const { files, log } = makeLog({
    append: () => {
      throw new Error("append blocked");
    },
  });
  log.start();
  log.append("stdout", "text");
  expect(log.finish()).toEqual({
    redacted: false,
    redactionKinds: [],
    writeError: true,
  });
  expect(files.get("coverage/jest.log")).toBe("text");
});

test("redacts streamed credentials before writing the log", () => {
  const { files, log } = makeLog({ redactionSecrets: ["private-value"] });
  log.start();
  log.append("stdout", "private-");
  log.append("stdout", "value\\n");
  log.append("unknown", "ignored");
  expect(files.get("coverage/jest.log")).not.toContain("private-value");
  expect(log.finish(["private-value"]).redacted).toBe(true);
  expect(files.get("coverage/jest.log")).toContain("[REDACTED]");
});
