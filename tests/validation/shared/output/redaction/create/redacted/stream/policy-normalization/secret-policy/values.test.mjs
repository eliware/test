import { expect, test } from "@jest/globals";
import normalizeSecretValues from "../../../../../../../../../../src/validation/shared/output/redaction/create/redacted/stream/policy-normalization/secret-policy/values.mjs";

test("returns normalized secrets and their maximum length", () => {
  expect(normalizeSecretValues(["a", "long"])).toEqual({
    values: ["long", "a"],
    maximumSecretLength: 4,
  });
});
