import { requiredIgnoreCases } from "../../../ignore-patterns.mjs";
import parseGitIgnoreProbeResults from "../parse-probe-results.mjs";

export default async function runRequiredIgnoreProbes(root, runGit) {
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
    if (error.code !== 1) return { errors: inspectionErrors(), ignored: new Set() };
    result = {
      code: 1,
      stdout: error.stdout ?? "",
    };
  }
  const code = result.code ?? 0;
  if (![0, 1].includes(code)) return { errors: inspectionErrors(), ignored: new Set() };
  const output = Buffer.isBuffer(result.stdout)
    ? result.stdout.toString("utf8")
    : (result.stdout ?? "");
  return {
    errors: [],
    ignored: parseGitIgnoreProbeResults(output, root),
  };
}

function inspectionErrors() {
  return requiredIgnoreCases.map(
    ([path]) => `Git ignore rules could not be inspected for ${path}.`,
  );
}
