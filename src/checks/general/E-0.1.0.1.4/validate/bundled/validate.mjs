import validateBundledConventionDocuments from "./convention/documents.mjs";
import validateBundledDirectiveSchema from "./directive-schema.mjs";

export default function validateBundledSpecificationsContent(schema, documents, namespace) {
  return [
    ...validateBundledDirectiveSchema(schema),
    ...validateBundledConventionDocuments(documents, namespace),
  ];
}
