import validateApplicationTestTools from "./metadata/policy.mjs";
import validateApplicationTestToolScripts from "./commands/policy.mjs";

export default function validateApplicationRunnerMetadata(packageJson) {
  return [
    ...validateApplicationTestTools(packageJson),
    ...validateApplicationTestToolScripts(packageJson),
  ];
}
