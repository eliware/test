import { expect, test } from "@jest/globals";
import pendingKeyLength from "../../../../../../../src/validation/shared/output/redaction/create/assignment-credential-filter/pending.mjs";

test("retains partial scoped names and credential keys", () => {
  expect(pendingKeyLength('prefix "@eliware/discord-webhook')).toBe(25);
  expect(pendingKeyLength("prefix pass")).toBe(4);
  expect(pendingKeyLength("ordinary text ")).toBe(0);
  expect(pendingKeyLength("@" + "a".repeat(100_000))).toBe(0);
  expect(pendingKeyLength("pass" + " ".repeat(300))).toBe(0);
});
