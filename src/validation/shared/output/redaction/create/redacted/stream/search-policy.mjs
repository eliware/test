import createBoundedSecretSearch from "../../bounded-secret-search.mjs";
import createPartialSecretSuffixTrimmer from "../../partial-secret-suffix-trimmer.mjs";
import isRedactedStreamPolicySuppressed from "./is-policy-suppressed.mjs";
import resolveSecretMatcher from "./search-policy/resolve-secret-matcher.mjs";
export default function createRedactedSearchPolicy(
  values,
  maximumSecretLength,
  outputLimit,
  workLimit,
  getSecretMatcher,
) {
  const trimSuffix =
    maximumSecretLength <= outputLimit ? createPartialSecretSuffixTrimmer(values) : null;
  const findSecretEnds = trimSuffix
    ? resolveSecretMatcher(values, workLimit, getSecretMatcher)
    : null;
  const suppressed = isRedactedStreamPolicySuppressed(
    maximumSecretLength,
    outputLimit,
    trimSuffix,
    findSecretEnds,
  );
  return {
    trimSuffix,
    findSecretEnds,
    findSafeBoundary: suppressed
      ? null
      : createBoundedSecretSearch(values, workLimit, findSecretEnds),
    suppressed,
  };
}
