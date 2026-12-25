import isUniversalIgnoreRule from "./ignore-patterns/is-universal-ignore-rule.mjs";
import requiredIgnoreCases from "./ignore-patterns/required-cases.mjs";
import validateProtectedIgnoreNegations from "./ignore-patterns/validate-protected-negations.mjs";

const requiredDirectories = [
  ...new Set(
    requiredIgnoreCases.flatMap(([path, shouldIgnore]) => {
      const match = /^nested\/([^/]+)\/item\.txt$/u.exec(path);
      return shouldIgnore && match ? [match[1]] : [];
    }),
  ),
];

export default function validateRequiredIgnoreRules(content) {
  const rules = content
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  const required = requiredDirectories.filter((name) => name !== ".git");
  const missing = required.filter(
    (name) => !rules.some((rule) => isUniversalIgnoreRule(rule, name)),
  );
  if (!rules.some((rule) => isUniversalIgnoreRule(rule, ".git"))) missing.push(".git");
  for (const name of [".DS_Store", "Thumbs.db"])
    if (!rules.some((rule) => isUniversalIgnoreRule(rule, name))) missing.push(name);
  const errors = missing.length
    ? [`.gitignore must define universal rules for: ${missing.join(", ")}.`]
    : [];
  if (
    !rules.includes(".env*") ||
    !rules.includes("!.env.example") ||
    !rules.includes("!**/.env.example")
  )
    errors.push(".gitignore must include .env*, !.env.example, and !**/.env.example.");
  const negationError = validateProtectedIgnoreNegations(rules);
  if (negationError) errors.push(negationError);
  return errors;
}
