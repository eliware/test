import getAlternativesGuidance from "./alternatives-guidance.mjs";

export default function formatLanguageGuidance(errors) {
  const guidance = getAlternativesGuidance(errors);
  return guidance ? [...errors, guidance].join("\n") : errors.join("\n");
}
