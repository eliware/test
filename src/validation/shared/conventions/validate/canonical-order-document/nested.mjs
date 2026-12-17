import hasType from "./types.mjs";
import isObject from "./is-object.mjs";

export default function validateNestedOrders(orders, contract, path, errors) {
  validateNestedMaps(orders, contract.nestedMaps, contract.nestedTypes, path, errors);
  validateNestedValues(orders, contract.nestedValues, path, errors);
}

function validateNestedValues(orders, nestedValues = {}, path, errors) {
  for (const [field, entries] of Object.entries(nestedValues)) {
    for (const [entry, required] of Object.entries(entries)) {
      for (const [key, value] of Object.entries(required)) {
        if (orders?.[field]?.[entry]?.[key] !== value)
          errors.push(`${path}.orders.${field}.${entry}.${key} must equal ${value}.`);
      }
    }
  }
}
function validateNestedMaps(orders, nestedMaps = {}, nestedTypes = {}, path, errors) {
  for (const [field, entries] of Object.entries(nestedMaps)) {
    for (const [entry, required] of Object.entries(entries)) {
      const values = orders?.[field]?.[entry];
      for (const key of required) {
        if (!Object.hasOwn(values ?? {}, key))
          errors.push(`${path}.orders.${field}.${entry}.${key} is required.`);
        else {
          const expectedType = nestedTypes[field]?.[entry]?.[key];
          if (expectedType && !hasType(values[key], expectedType))
            errors.push(`${path}.orders.${field}.${entry}.${key} must be ${expectedType}.`);
        }
      }
      if (isObject(values))
        for (const key of Object.keys(values))
          if (!required.includes(key))
            errors.push(`${path}.orders.${field}.${entry}.${key} is not supported.`);
    }
  }
}
