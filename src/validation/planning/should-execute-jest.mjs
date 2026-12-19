export default function shouldExecuteJest(
  executeJestOption,
  appliedProfiles,
  workspaceHasCode = false,
) {
  return (
    executeJestOption !== false &&
    appliedProfiles.some(
      (profile) =>
        profile === "application" ||
        profile === "library" ||
        (["general", "workspace", "infrastructure"].includes(profile) && workspaceHasCode),
    )
  );
}
