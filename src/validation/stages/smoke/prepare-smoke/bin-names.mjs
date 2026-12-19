export default function resolveBinNames(packageJson) {
  if (typeof packageJson?.bin === "string")
    return packageJson.name ? [packageJson.name.split("/").at(-1)] : [];
  return Object.keys(packageJson?.bin ?? {});
}
