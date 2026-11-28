import { expect, test } from "@jest/globals";
import resolveSecretLimits from "../../../../../../../../../../src/validation/shared/output/redaction/create/redacted/stream/policy-normalization/secret-policy/limits.mjs";

test("resolves stream bounds from the maximum secret length", () => {
  expect(resolveSecretLimits(100, 4)).toEqual({
    outputLimit: expect.any(Number),
    workLimit: expect.any(Number),
    pendingLimit: expect.any(Number),
  });
});
