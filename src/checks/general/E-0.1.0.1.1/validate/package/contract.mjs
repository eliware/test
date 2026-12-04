import validatePackageMetadata from "./metadata.mjs";
import validatePackageKeyOrder from "./key-order.mjs";

export default function validatePackageContract(packageJson) {
  return [...validatePackageMetadata(packageJson), ...validatePackageKeyOrder(packageJson)];
}
