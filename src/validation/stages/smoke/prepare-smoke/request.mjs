import resolveSmokeTarget from "../resolve-smoke-target.mjs";
import validateNpmConsumerSmokeRequest from "../validate/npm-consumer-smoke-request.mjs";

export default async function prepareSmokeRequest({
  root,
  target,
  packageJson,
  inspectTargetRoot,
}) {
  const request = validateNpmConsumerSmokeRequest({ root, target, packageJson });
  if (request.error) return request;
  return resolveSmokeTarget(root, request.targetRoot, inspectTargetRoot);
}
