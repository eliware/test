import normalizeRedactionPolicySecrets from "../../../../../normalize-redaction-policy-secrets.mjs";
import getMaximumSecretLength from "./maximum-secret-length.mjs";

export default function normalizeSecretValues(secrets) {
  const values = normalizeRedactionPolicySecrets(secrets);
  const maximumSecretLength = getMaximumSecretLength(values);
  return { values, maximumSecretLength };
}
