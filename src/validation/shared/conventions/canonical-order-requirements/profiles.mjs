export const canonicalProfileOrder = [
  "application",
  "database",
  "cli",
  "discord",
  "mcp-server",
  "web",
  "library",
  "infrastructure",
  "workspace",
  "documentation",
  "npm-published",
  "ghcr-published",
  "private",
];
export const canonicalAgentProfileOrder = canonicalProfileOrder.filter(
  (profile) => profile !== "npm-published",
);
