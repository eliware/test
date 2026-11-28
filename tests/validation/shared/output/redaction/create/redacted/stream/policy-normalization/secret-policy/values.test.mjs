import { expect, test } from "@jest/globals";
import normalizeSecretValues from "../../../../../../../../../../src/validation/shared/output/redaction/create/redacted/stream/policy-normalization/secret-policy/values.mjs";

test("removes empty and duplicate values and sorts longer values first", () => {
  expect(normalizeSecretValues(["short", "longest", "", "short"])).toEqual({
    values: ["longest", "short"],
    maximumSecretLength: 7,
  });
});
