import isDirectTestCommand from "./recognize/direct.mjs";
import isRuntimeTestCommand from "./recognize/runtime.mjs";
import findShellCommand from "./recognize/wrappers.mjs";
import isWrappedTestCommand from "./recognize/wrappers/is-wrapped-test-command.mjs";
import normalizeCommandPrefix from "./parse-command/normalize-command-prefix.mjs";

export default function isTestCommand(command, names) {
  const normalized = normalizeCommandPrefix(command);
  const shellCommand = findShellCommand(normalized);
  if (shellCommand) return isTestCommand(shellCommand, names);
  return (
    isDirectTestCommand(normalized, names) ||
    isWrappedTestCommand(normalized, names) ||
    isRuntimeTestCommand(normalized)
  );
}
