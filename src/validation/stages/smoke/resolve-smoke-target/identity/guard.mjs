import createUntrustedTargetError from "./error.mjs";
export default function createSmokeTargetIdentityGuard(targetRoot, identity, inspect) {
  return async () => {
    let current;
    try {
      current = await inspect(targetRoot);
    } catch {
      throw createUntrustedTargetError();
    }
    if (
      !current.isDirectory() ||
      current.dev !== identity.dev ||
      current.ino !== identity.ino ||
      current.birthtimeMs !== identity.birthtimeMs
    )
      throw createUntrustedTargetError();
  };
}
