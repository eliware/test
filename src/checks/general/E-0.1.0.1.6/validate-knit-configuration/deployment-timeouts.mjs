export default function validateDeploymentTimeout(deployment, label) {
  const timeout = deployment?.timeoutMs;
  return timeout === undefined || (Number.isInteger(timeout) && timeout > 0 && timeout <= 300000)
    ? []
    : [`${label} timeoutMs must be an integer from 1 to 300000.`];
}
