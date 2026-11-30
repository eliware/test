import { parse } from "@babel/parser";

export default function parseJavaScriptProse(source, parserOptions = {}) {
  try {
    return parse(source, {
      sourceType: "unambiguous",
      plugins: ["jsx"],
      ...parserOptions,
    });
  } catch {
    return null;
  }
}
