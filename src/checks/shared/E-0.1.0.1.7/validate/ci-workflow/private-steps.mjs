export default function validatePrivateSteps(steps) {
  const expected = [
    { uses: "actions/checkout@v7", with: { "fetch-depth": 0 } },
    { run: "node -e \"if (Number(process.versions.node.split('.')[0]) !== 26) process.exit(1)\"" },
    { run: "npm --version" },
    { run: "npm ci" },
    { run: "npm test" },
  ];
  if (JSON.stringify(steps) === JSON.stringify(expected)) return [];
  return [
    "ci.yaml private test job must use checkout v7, the Node.js 26 guard, npm --version, npm ci, and npm test.",
  ];
}
