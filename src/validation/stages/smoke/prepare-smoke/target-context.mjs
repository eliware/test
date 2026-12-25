import prepareSmokeRequest from "./request.mjs";
import prepareSmokeTarget from "./target.mjs";
export default async function prepareSmokeTargetContext(options) {
  const request = await prepareSmokeRequest(options);
  if (request.error) return request;
  return prepareSmokeTarget({
    targetResolution: request,
    packageJson: options.packageJson,
    env: options.env,
  });
}
