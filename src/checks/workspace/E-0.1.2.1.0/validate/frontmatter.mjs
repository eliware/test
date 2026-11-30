import { parseDocument } from "yaml";

const allowedFrontmatter = new Set(["name", "description", "license", "allowed-tools", "metadata"]);

export default function validateFrontmatter(source, path, folderName) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  if (!match) return { errors: [`${path} must start with YAML frontmatter between --- lines.`] };
  const parsed = parseDocument(match[1], { uniqueKeys: true });
  if (parsed.errors.length)
    return { errors: [`${path} has invalid frontmatter: ${parsed.errors[0].message}`] };
  const metadata = parsed.toJSON();
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata))
    return { errors: [`${path} frontmatter must be a mapping.`] };
  const errors = [];
  for (const key of Object.keys(metadata))
    if (!allowedFrontmatter.has(key))
      errors.push(`${path} has unsupported frontmatter key '${key}'.`);
  if (typeof metadata.name !== "string" || !metadata.name.trim())
    errors.push(`${path} requires a non-empty name.`);
  else {
    if (metadata.name.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.name))
      errors.push(
        `${path} name must use lowercase letters, digits, and single hyphens, up to 64 characters.`,
      );
    if (metadata.name !== folderName)
      errors.push(`${path} name must match its directory '${folderName}'.`);
  }
  if (typeof metadata.description !== "string" || !metadata.description.trim())
    errors.push(`${path} requires a non-empty description.`);
  else {
    if (metadata.description.length > 1024)
      errors.push(`${path} description must not exceed 1024 characters.`);
    if (/[<>]/.test(metadata.description))
      errors.push(`${path} description must not contain angle brackets.`);
    if (/^\s*\[?TODO\b/i.test(metadata.description))
      errors.push(`${path} description must replace TODO placeholders.`);
  }
  return { body: match[2], errors };
}
