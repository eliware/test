export default function getMaximumSecretLength(values) {
  return values?.reduce((maximum, secret) => Math.max(maximum, secret.length), 0) ?? 0;
}
