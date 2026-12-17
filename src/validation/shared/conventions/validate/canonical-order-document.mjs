import hasType from "./canonical-order-document/types.mjs";
import isObject from "./canonical-order-document/is-object.mjs";
import validateNestedOrders from "./canonical-order-document/nested.mjs";
import { canonicalOrderRequirements } from "../canonical-order-requirements.mjs";
export default function validateCanonicalOrderDocument(document, path) {
  const name = path.split("/").at(-1);
  const contract = canonicalOrderRequirements[name];
  if (!contract) return [];
  const errors = [];
  const orders = document?.orders;
  for (const [field, type] of Object.entries(contract.fields)) {
    if (!Object.hasOwn(orders ?? {}, field)) {
      errors.push(`${path}.orders.${field} is required.`);
      continue;
    }
    if (!hasType(orders[field], type)) errors.push(`${path}.orders.${field} must be ${type}.`);
    const requiredKeys = contract.maps?.[field] ?? [];
    for (const key of requiredKeys) {
      if (!Object.hasOwn(orders[field] ?? {}, key))
        errors.push(`${path}.orders.${field}.${key} is required.`);
    }
    if (contract.maps?.[field] && isObject(orders[field]))
      for (const key of Object.keys(orders[field]))
        if (!requiredKeys.includes(key))
          errors.push(`${path}.orders.${field}.${key} is not supported.`);
  }
  validateNestedOrders(orders, contract, path, errors);
  return errors;
}
