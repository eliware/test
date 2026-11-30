import formatNpmOutdatedError from "../format-npm-outdated-error.mjs";
import parseNpmOutdatedJson from "./json.mjs";

export default function parseNpmOutdatedResponse(output, env) {
  if (![0, 1].includes(output.code))
    throw new Error(formatNpmOutdatedError("process", output, env));
  try {
    return parseNpmOutdatedJson(output.stdout);
  } catch {
    throw new Error(formatNpmOutdatedError("json", output, env));
  }
}
