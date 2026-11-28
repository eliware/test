import normalizeRedactionPolicySecrets from "../../../../../normalize-redaction-policy-secrets.mjs";

export default function normalizeSecretValues(secrets) {
  const values = normalizeRedactionPolicySecrets(secrets);
  const maximumSecretLength =
    values?.reduce((maximum, secret) => Math.max(maximum, secret.length), 0) ?? 0;
  return { values, maximumSecretLength };
}
