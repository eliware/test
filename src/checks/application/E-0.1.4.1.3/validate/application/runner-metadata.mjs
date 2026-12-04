import validateApplicationTestTools from "./metadata/test-tools.mjs";
import validateApplicationTestToolScripts from "./commands/test-tool-scripts.mjs";

export default function validateApplicationRunnerMetadata(packageJson) {
  return [
    ...validateApplicationTestTools(packageJson),
    ...validateApplicationTestToolScripts(packageJson),
  ];
}
