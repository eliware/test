import validatePublicationMetadata from "../../pack/validate/publication-metadata.mjs";
import validateSourcePackageIdentity from "./source-package-identity.mjs";
import resolveSmokeTargetPath from "./request-path.mjs";
export default function validateNpmConsumerSmokeRequest({ root, target, packageJson }) {
  const pathResult = resolveSmokeTargetPath(root, target);
  if (pathResult.error) return pathResult;
  const metadataError = validatePublicationMetadata(packageJson, {
    selfHosted: packageJson?.name === "@eliware/test",
  });
  if (metadataError)
    return {
      error: metadataError,
    };
  const identityError = validateSourcePackageIdentity(packageJson);
  if (identityError)
    return {
      error: identityError,
    };
  return pathResult;
}
