const ignoredDirectories = [
  "node_modules",
  ".git",
  "coverage",
  "dist",
  "build",
  "generated",
  "artifacts",
  "test-results",
];
const nestedRoots = ["nested", "nested/deep", "nested/deep/layer", "nested/deep/layer/four"];
export default [
  ["package.json", false],
  [".env", true],
  [".env.production.local", true],
  [".env.example", false],
  ["nested/.env.local", true],
  ["nested/.env.example", false],
  ...nestedRoots.flatMap((root) =>
    ignoredDirectories.map((directory) => [`${root}/${directory}/item.txt`, true]),
  ),
  ["nested/.DS_Store", true],
  ["nested/Thumbs.db", true],
];
