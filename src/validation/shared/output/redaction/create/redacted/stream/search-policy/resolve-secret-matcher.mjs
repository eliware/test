import createSecretTextMatcher from "../../../secret-text-matcher.mjs";

export default function resolveSecretMatcher(values, workLimit, getSecretMatcher) {
  const matcher = getSecretMatcher
    ? getSecretMatcher(values, {
        maxScanWork: workLimit,
      })
    : createSecretTextMatcher(
        values,
        values.length === 0
          ? {}
          : {
              maxScanWork: workLimit,
            },
      );
  return typeof matcher === "function" ? matcher : null;
}
