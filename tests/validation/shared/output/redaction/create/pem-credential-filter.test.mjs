import { expect, test } from "@jest/globals";
import createPemCredentialFilter from "../../../../../../src/validation/shared/output/redaction/create/pem-credential-filter.mjs";

test("redacts split PEM blocks and preserves surrounding text", () => {
  const filter = createPemCredentialFilter();
  const output = [
    filter.push("before ---"),
    filter.push("--BEGIN PRIVATE KEY-----\nprivate"),
    filter.push(" contents\n-----END PRIVATE"),
    filter.push(" KEY----- after"),
    filter.finish(),
  ].join("");
  expect(output).toBe("before [REDACTED] after");
});

test("handles complete blocks, partial markers, and unfinished blocks", () => {
  const filter = createPemCredentialFilter();
  expect(filter.push("plain text ")).toBe("plain text ");
  expect(filter.push("-----BEGIN PUBLIC KEY-----x-----END PUBLIC KEY-----")).toBe("[REDACTED]");
  expect(filter.push("-----BE")).toBe("");
  expect(filter.finish()).toBe("-----BE");
  const unfinished = createPemCredentialFilter();
  expect(unfinished.push("-----BEGIN PRIVATE KEY-----secret")).toBe("[REDACTED]");
  expect(unfinished.finish()).toBe("");
});
