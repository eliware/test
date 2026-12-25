import readReadmeSection from "../../readme/section.mjs";
import readCanonicalOrder from "../../../../validation/shared/conventions/read-canonical-order.mjs";

export default function validateReadmeFooterCopy(markdown) {
  const order = readCanonicalOrder("readme-sections.yaml");
  if (readReadmeSection(markdown, "License").trim() !== order.licenseLink)
    return "README.md License must contain the exact MIT link.";
  if (readReadmeSection(markdown, "Support").trim() !== order.supportBlock)
    return "README.md Support must contain the exact support section.";
  return null;
}
