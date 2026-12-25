import splitTestCommandChain from "./parse-command.mjs";
import isTestCommand from "./dispatch.mjs";

export default function matchTestCommandChain(value, names) {
  return splitTestCommandChain(value).some((part) => isTestCommand(part, names));
}
