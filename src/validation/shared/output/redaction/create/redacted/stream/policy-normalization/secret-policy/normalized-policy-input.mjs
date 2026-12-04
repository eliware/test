export default function createNormalizedPolicyInput(secretValues, maximumSecretLength, bounds) {
  return {
    values: secretValues,
    maximumSecretLength,
    bounds,
  };
}
