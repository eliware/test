import validateExternalLink from "../../external-markdown-link.mjs";

export default function validateExternalMarkdownReference(file, reference) {
  if (!/^(?:https?|mailto):/iu.test(reference) && !reference.startsWith("//"))
    return { handled: false, error: null };
  const error = validateExternalLink(reference);
  return {
    handled: true,
    error: error ? `${error} in ${file}.` : null,
  };
}
