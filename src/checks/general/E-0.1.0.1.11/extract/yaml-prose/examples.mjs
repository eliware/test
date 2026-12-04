export default function isYamlExamplePath(path) {
  return path.some((segment) => segment === "examples");
}
