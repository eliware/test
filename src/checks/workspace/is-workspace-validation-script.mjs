export default function isWorkspaceValidationScript(name, command) {
  return (
    ["test", "lint", "format", "format:check", "audit"].includes(name) &&
    typeof command === "string" &&
    /^eliware-test(?:\s+--[\w:-]+(?:=[\w.-]+)?)*$/u.test(command)
  );
}
