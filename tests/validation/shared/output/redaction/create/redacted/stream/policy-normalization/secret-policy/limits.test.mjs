import { expect, test } from "@jest/globals";
import resolveSecretLimits from "../../../../../../../../../../src/validation/shared/output/redaction/create/redacted/stream/policy-normalization/secret-policy/limits.mjs";

test("uses explicit search and pending limits", () => {
  expect(resolveSecretLimits(100, 4, 12, 20)).toEqual({
    outputLimit: 100,
    workLimit: 12,
    pendingLimit: 20,
  });
});
