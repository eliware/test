import { expect, test } from "@jest/globals";
import createNormalizedPolicyInput from "../../../../../../../../../../src/validation/shared/output/redaction/create/redacted/stream/policy-normalization/secret-policy/normalized-policy-input.mjs";

test("assembles normalized secret values, their maximum length, and resolved bounds", () => {
  const values = ["token-suffix", "token"];
  const bounds = {
    outputLimit: 32,
    workLimit: 12,
    pendingLimit: 12,
  };
  expect(createNormalizedPolicyInput(values, 12, bounds)).toEqual({
    values,
    maximumSecretLength: 12,
    bounds,
  });
});
