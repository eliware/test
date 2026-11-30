import { expect, test } from "@jest/globals";
import getMaximumSecretLength from "../../../../../../../../../../src/validation/shared/output/redaction/create/redacted/stream/policy-normalization/secret-policy/maximum-secret-length.mjs";

test("returns the longest secret length", () => {
  expect(getMaximumSecretLength(["a", "longest", "secret"])).toBe(7);
});

test("returns zero for an empty or missing list", () => {
  expect(getMaximumSecretLength([])).toBe(0);
  expect(getMaximumSecretLength()).toBe(0);
});
