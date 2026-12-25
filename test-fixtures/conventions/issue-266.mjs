export const markdownTechnicalIdentifiers = [
  "😀 /opt/Eliware/bin and admin@Eliware.org. Eliware remains prose.",
  "```text",
  "Eliware inside a multiline code block.",
  "Keep this code example ignored.",
  "```",
  "📝 Eliware remains prose on line six.",
].join("\n");

export const markdownFormattedProjectNames = [
  "**@eliware/Test**",
  "*@eliware/Test*",
  "**@eliware/test**",
  "*@eliware/test*",
  "`@eliware/Test`",
  "Test the backup.",
  "Network connectivity failed.",
].join("\n");

export const retiredDeploymentTargets = `version: 1
on:
  push:
    deployments:
      - target: nas
        cwd: /opt/dev/bin
        commands: [git pull]
      - target: dev
        cwd: /app
        commands: [npm test]
  tags:
    v*:
      deployments:
        - target: dev
          cwd: /app
          commands: [npm test]
`;

export const allowedDeploymentTargets = `version: 1
on:
  push:
    deployments:
      - target: nas
        cwd: /opt/dev/bin
        commands: [git pull]
      - target: development
        cwd: /workspace/dev/check
        commands: [npm test]
      - target: devops
        cwd: /app
        commands: [npm ci]
  tags:
    v*:
      deployments: []
`;
