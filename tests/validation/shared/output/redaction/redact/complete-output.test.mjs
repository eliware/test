import { expect, test } from "@jest/globals";
import redactCompleteOutput from "../../../../../../src/validation/shared/output/redaction/redact/complete-output.mjs";
import createSecretTextMatcher from "../../../../../../src/validation/shared/output/redaction/create/secret-text-matcher.mjs";
test("redacts known matches and trims a partial secret suffix", () => {
  expect(
    redactCompleteOutput("progress opaque-token credential-", {
      suppressed: false,
      values: ["opaque-token"],
      workLimit: 100,
      findSecretEnds: createSecretTextMatcher(["opaque-token"]),
      trimSuffix: (text) => text.replace("credential-", ""),
    }),
  ).toBe("progress [REDACTED] ");
});
test("suppresses diagnostics when policy, search budget, or matcher rejects them", () => {
  const options = {
    suppressed: false,
    values: ["secret"],
    workLimit: 2,
    findSecretEnds: () => null,
    trimSuffix: (text) => text,
  };
  expect(
    redactCompleteOutput("safe", {
      ...options,
      suppressed: true,
    }),
  ).toBe("");
  expect(redactCompleteOutput("safe", options)).toBe("");
  expect(
    redactCompleteOutput("safe", {
      ...options,
      workLimit: 10,
      findSecretEnds: () => null,
    }),
  ).toBe("");
  expect(
    redactCompleteOutput("visible secret", {
      ...options,
      workLimit: 100,
      findSecretEnds: (text) =>
        Array.from(
          {
            length: text.length + 1,
          },
          () => 0,
        ),
    }),
  ).toBe("");
  expect(
    redactCompleteOutput("x", {
      ...options,
      workLimit: 10,
      findSecretEnds: () => {
        const matchEnds = [0, 0];
        delete matchEnds[0];
        return matchEnds;
      },
    }),
  ).toBe("");
});
test("suppresses diagnostics when the secret matcher throws", () => {
  expect(
    redactCompleteOutput("diagnostic with secret", {
      suppressed: false,
      values: ["secret"],
      workLimit: 100,
      findSecretEnds: () => {
        throw new Error("matcher failed");
      },
      trimSuffix: (text) => text,
    }),
  ).toBe("");
});
test("suppresses complete diagnostics when matcher construction exceeds its budget", () => {
  const values = ["sensitive-token"];
  const output = redactCompleteOutput("command failed: sensitive-token", {
    suppressed: false,
    values,
    workLimit: 1,
    findSecretEnds: createSecretTextMatcher(values, {
      maxScanWork: 1,
    }),
    trimSuffix: (text) => text,
  });
  expect(output).toBe("");
});
