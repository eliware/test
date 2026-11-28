import isJestPolicyFile from "../policy-file.mjs";

export default function selectJestPolicyFiles(paths) {
  return paths.filter(isJestPolicyFile);
}
