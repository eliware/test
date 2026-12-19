export default function resolveWorkflowPolicy(packageJson) {
  const profiles = packageJson?.eliware?.apply;
  if (
    !Array.isArray(profiles) ||
    !profiles.includes("general") ||
    profiles.some((profile) => typeof profile !== "string" || !profile.trim()) ||
    new Set(profiles).size !== profiles.length
  )
    throw new Error("package.json.eliware.apply must contain valid profiles.");
  const privateRepo = profiles.includes("private");
  return {
    visibility: privateRepo ? "private" : "public",
    runner: privateRepo ? "centos10-node26" : "ubuntu-latest",
    privateRepo,
  };
}
