export const canonicalProfileOrder = [
  "application",
  "database",
  "cli",
  "discord",
  "web",
  "library",
  "infrastructure",
  "workspace",
  "npm-published",
  "ghcr-published",
  "private",
];
export const canonicalAgentProfileOrder = canonicalProfileOrder.filter(
  (profile) => profile !== "npm-published",
);
