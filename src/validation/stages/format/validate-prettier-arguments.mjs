const wrapperReservedOptions = new Set([
  "--write",
  "-w",
  "--check",
  "-c",
  "--list-different",
  "-l",
  "--config",
  "--no-config",
  "--config-precedence",
  "--no-editorconfig",
  "--ignore-path",
  "--no-ignore",
  "--with-node-modules",
  "--range-start",
  "--range-end",
  "--require-pragma",
  "--insert-pragma",
  "--parser",
  "--stdin-filepath",
  "--plugin",
  "--plugin-search-dir",
  "--plugin-search-path",
  "--print-width",
  "--tab-width",
  "--use-tabs",
  "--no-use-tabs",
  "--semi",
  "--no-semi",
  "--single-quote",
  "--no-single-quote",
  "--quote-props",
  "--jsx-single-quote",
  "--trailing-comma",
  "--bracket-spacing",
  "--no-bracket-spacing",
  "--bracket-same-line",
  "--no-bracket-same-line",
  "--arrow-parens",
  "--prose-wrap",
  "--end-of-line",
  "--embedded-language-formatting",
  "--html-whitespace-sensitivity",
  "--vue-indent-script-and-style",
  "--single-attribute-per-line",
  "--object-wrap",
  "--no-object-wrap",
  "--experimental-operator-position",
  "--experimental-ternaries",
  "--help",
  "-h",
  "--version",
  "-v",
  "--find-config-path",
  "--file-info",
  "--support-info",
]);
export default function validatePrettierArguments(args) {
  if (!Array.isArray(args)) return "Prettier arguments must be an array of strings.";
  const failures = [];
  for (const argument of args) {
    if (typeof argument !== "string") {
      failures.push("Prettier arguments must be an array of strings.");
      continue;
    }
    if (!argument.startsWith("-") || argument === "--") {
      failures.push(
        `Prettier path argument ${argument} conflicts with wrapper-reserved file coverage.`,
      );
      continue;
    }
    const option = argument.split("=", 1)[0];
    if (isWrapperReservedOption(option) || option.startsWith("--experimental-")) {
      failures.push(
        `Prettier argument ${argument} conflicts with wrapper-reserved formatting mode, configuration, or file coverage.`,
      );
    }
  }
  return failures.length ? failures.join("\n") : null;
}
function isWrapperReservedOption(option) {
  if (wrapperReservedOptions.has(option)) return true;
  if (!option.startsWith("--")) return false;
  return [...wrapperReservedOptions].some(
    (reservedOption) => reservedOption.startsWith("--") && reservedOption.startsWith(option),
  );
}
