export default function parseNpmOutdatedJson(source) {
  const value = JSON.parse(source);
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new TypeError("npm outdated response must be a JSON object.");
  return value;
}
