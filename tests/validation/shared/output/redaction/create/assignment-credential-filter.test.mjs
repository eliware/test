import { expect, test } from "@jest/globals";
import createAssignmentCredentialFilter from "../../../../../../src/validation/shared/output/redaction/create/assignment-credential-filter.mjs";

test("redacts split assignments and resumes after their values", () => {
  const filter = createAssignmentCredentialFilter();
  const output =
    ["pass", "word=example-", "secret next ", "token='multi", " line' done"]
      .map((part) => filter.push(part))
      .join("") + filter.finish();
  expect(output).toBe("password=[REDACTED] next token=[REDACTED] done");
});

test("redacts header lines and escaped quotes", () => {
  const filter = createAssignmentCredentialFilter();
  const output =
    filter.push("Authorization: Bearer secret") +
    filter.push('\npassword="a\\"b" next') +
    filter.finish();
  expect(output).toBe("Authorization: [REDACTED]\npassword=[REDACTED] next");
});

test("flushes ordinary text and discards unfinished credentials", () => {
  const filter = createAssignmentCredentialFilter();
  expect(filter.push("hello pass")).toBe("hello ");
  expect(filter.finish()).toBe("pass");
  const unfinished = createAssignmentCredentialFilter();
  expect(unfinished.push("token=")).toBe("token=[REDACTED]");
  expect(unfinished.finish()).toBe("");
});

test("redacts prefixed keys and whitespace split after the separator", () => {
  const filter = createAssignmentCredentialFilter();
  const output =
    ["MYSQL_PASS", "WORD=", "  ", "'example secret'", " next"]
      .map((part) => filter.push(part))
      .join("") + filter.finish();
  expect(output).toBe("MYSQL_PASSWORD=[REDACTED] next");
});

test("passes through punctuation without a candidate key", () => {
  const filter = createAssignmentCredentialFilter();
  expect(filter.push("! ")).toBe("! ");
  expect(filter.push("a".repeat(65))).toBe("a".repeat(65));
  expect(filter.finish()).toBe("");
});

test("skips unrelated assignments before a credential", () => {
  const filter = createAssignmentCredentialFilter();
  expect(filter.push("port=3306 password=example ") + filter.finish()).toBe(
    "port=3306 password=[REDACTED] ",
  );
});

test("preserves long text without assignments", () => {
  const filter = createAssignmentCredentialFilter();
  const text = "a-".repeat(10000) + "!";
  expect(filter.push(text) + filter.finish()).toBe(text);
});
