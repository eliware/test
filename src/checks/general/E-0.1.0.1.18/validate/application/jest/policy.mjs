import validateJestSettings from "./settings.mjs";
import validateApplicationRunnerMetadata from "../runner-metadata.mjs";
import validateJestSourcePolicy from "../source-policy.mjs";
export default async function validateApplicationJestPolicy(context) {
  const errors = validateJestSettings(context.packageJson ?? {});
  errors.push(...validateApplicationRunnerMetadata(context.packageJson ?? {}));
  errors.push(...(await validateJestSourcePolicy(context)));
  return errors;
}
