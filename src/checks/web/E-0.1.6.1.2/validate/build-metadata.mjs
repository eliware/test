const expectedBuildCommand = "webpack --config webpack.config.mjs";
const dependencySections = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
];

export default function validateBuildMetadata(packageJson = {}) {
  const errors = [];
  for (const name of ["webpack", "webpack-cli"]) {
    const found = dependencySections.some((section) => {
      const value = packageJson[section]?.[name];
      return typeof value === "string" && Boolean(value.trim());
    });
    if (!found) errors.push(`Web applications must directly declare ${name}.`);
  }
  if (packageJson.scripts?.build !== expectedBuildCommand)
    errors.push(
      "Web applications must define scripts.build as webpack --config webpack.config.mjs.",
    );
  return errors;
}
