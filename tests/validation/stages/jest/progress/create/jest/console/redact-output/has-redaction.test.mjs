import { expect, test } from "@jest/globals";
import hasJestOutputRedaction from "../../../../../../../../../src/validation/stages/jest/progress/create/jest/console/redact-output/has-redaction.mjs";

test("detects redaction in captured output", () => {
  expect(hasJestOutputRedaction({}, "secret", {}, "[REDACTED]")).toBe(true);
});

test("detects redaction in an individual stream", () => {
  expect(
    hasJestOutputRedaction({ stdout: ["secret"] }, "safe", { stdout: "[REDACTED]" }, "safe"),
  ).toBe(true);
});

test("returns false when captured output and streams stay unchanged", () => {
  expect(hasJestOutputRedaction({ stdout: ["safe"] }, "safe", { stdout: "safe" }, "safe")).toBe(
    false,
  );
});
