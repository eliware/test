import { expect, jest, test } from "@jest/globals";
import resolveSecretMatcher from "../../../../../../../../../src/validation/shared/output/redaction/create/redacted/stream/search-policy/resolve-secret-matcher.mjs";

test("uses the injected matcher with a work limit", () => {
  const matcher = jest.fn(() => () => []);
  expect(resolveSecretMatcher(["secret"], 100, matcher)).toEqual(expect.any(Function));
  expect(matcher).toHaveBeenCalledWith(["secret"], { maxScanWork: 100 });
});

test("uses the default matcher and rejects invalid matcher results", () => {
  const matcher = resolveSecretMatcher([], 100);
  expect(matcher("text")).toEqual([0, 0, 0, 0, 0]);
  expect(resolveSecretMatcher(["secret"], 100, () => null)).toBeNull();
});
