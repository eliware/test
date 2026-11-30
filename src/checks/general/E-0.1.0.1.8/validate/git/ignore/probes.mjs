import { requiredIgnoreCases } from "../../ignore-patterns.mjs";
import parseGitIgnoreProbeResults from "./parse-probe-results.mjs";
import compareRequiredIgnoreProbes from "./probes/compare-required-probes.mjs";
export default async function validateGitIgnoreProbes(root, runGit) {
  let result;
  try {
    result = await runGit(
      "git",
      ["-C", root, "check-ignore", "--verbose", "--", ...requiredIgnoreCases.map(([path]) => path)],
      {
        windowsHide: true,
      },
    );
  } catch (error) {
    if (error.code !== 1) return inspectionErrors();
    result = {
      code: 1,
      stdout: error.stdout ?? "",
    };
  }
  const code = result.code ?? 0;
  if (![0, 1].includes(code)) return inspectionErrors();
  const output = Buffer.isBuffer(result.stdout)
    ? result.stdout.toString("utf8")
    : (result.stdout ?? "");
  const ignored = parseGitIgnoreProbeResults(output, root);
  return compareRequiredIgnoreProbes(ignored);
}
function inspectionErrors() {
  return requiredIgnoreCases.map(
    ([path]) => `Git ignore rules could not be inspected for ${path}.`,
  );
}
