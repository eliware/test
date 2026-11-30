const guidance =
  "The alternatives are examples. They are not requirements. Rewrite the text with grammatical wording that omits the listed term.";

export default function getAlternativesGuidance(errors) {
  return errors.some((error) => error.includes(". Suggested alternatives:")) ? guidance : null;
}
