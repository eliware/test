import { expect, test } from "@jest/globals";
import createUrlCredentialFilter from "../../../../../../src/validation/shared/output/redaction/create/url-credential-filter.mjs";

test.each(["mysql", "https", "postgresql"])("redacts split %s URLs", (scheme) => {
  const filter = createUrlCredentialFilter();
  const output = [
    filter.push(scheme.slice(0, 2)),
    filter.push(scheme.slice(2) + "://alice:"),
    filter.push("example-password@localhost/db"),
    filter.finish(),
  ].join("");
  expect(output).toBe(scheme + "://[REDACTED]@localhost/db");
});

test("handles plain text, final authorities, and oversized authorities", () => {
  const filter = createUrlCredentialFilter();
  expect(filter.push("hello world ")).toBe("hello world ");
  expect(filter.push("mysql://host")).toBe("");
  expect(filter.finish()).toBe("mysql://host");
  const oversized = createUrlCredentialFilter();
  expect(oversized.push("mysql://" + "a".repeat(8193))).toBe("mysql://[REDACTED]");
  expect(oversized.push("secret@host/db next")).toBe(" next");
  expect(oversized.finish()).toBe("");
  const terminated = createUrlCredentialFilter();
  expect(terminated.push("mysql://" + "a".repeat(8193) + " next")).toBe("mysql://[REDACTED] next");
});

test("keeps oversized authorities suppressed across chunks", () => {
  const filter = createUrlCredentialFilter();
  expect(filter.push("mysql://" + "a".repeat(8193))).toBe("mysql://[REDACTED]");
  expect(filter.push("secret")).toBe("");
  expect(filter.push(" next")).toBe(" next");
  expect(filter.finish()).toBe("");
});

test("flushes partial scheme text and handles shared scheme prefixes", () => {
  const filter = createUrlCredentialFilter();
  expect(filter.push("text htt")).toBe("text ");
  expect(filter.push("p")).toBe("");
  expect(filter.finish()).toBe("http");
});

test("redacts apostrophes in URL user information across chunks", () => {
  const filter = createUrlCredentialFilter();
  expect(filter.push("mysql://alice:pa'") + filter.push("ss@localhost/db") + filter.finish()).toBe(
    "mysql://[REDACTED]@localhost/db",
  );
});

test("redacts SQL URL query credentials split across chunks", () => {
  const filter = createUrlCredentialFilter();
  expect(
    filter.push("mysql://localhost/db?pass") +
      filter.push("word=example-secret ") +
      filter.finish(),
  ).toBe("mysql://localhost/db?password=[REDACTED] ");
});
