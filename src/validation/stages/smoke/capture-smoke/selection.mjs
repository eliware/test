import { join } from "node:path";

export default function selectSmokePaths(root, packageName, binNames) {
  const packagePath = join(root, "node_modules", ...packageName.split("/"));
  const paths = [
    join(root, "package.json"),
    join(root, "package-lock.json"),
    join(root, "npm-shrinkwrap.json"),
    join(root, "node_modules", ".package-lock.json"),
    packagePath,
    ...binNames.map((name) => join(root, "node_modules", ".bin", name)),
  ];
  return [...new Set(paths)];
}
