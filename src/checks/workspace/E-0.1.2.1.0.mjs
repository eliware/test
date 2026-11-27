import { parseDocument } from "yaml";
import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateProfileDocumentation from "../../validation/shared/conventions/validate/profile/documentation.mjs";

export const ruleId = "E-0.1.2.1.0";
export const repositoryInventoryOptions = { expandedDirectories: ["skills"] };
const allowedFrontmatter = new Set(["name", "description", "license", "allowed-tools", "metadata"]);

export default async function run(context = {}) {
  const inventory = context.repositoryInventory;
  if (!inventory?.files || !inventory.readText)
    return fail(ruleId, "Repository inventory is required for workspace skill checks.");
  const errors = await validateProfileDocumentation("workspace", inventory);
  let files;
  try {
    files = await inventory.files("all");
  } catch (error) {
    return fail(ruleId, `Workspace files could not be inspected: ${error.message}`);
  }
  const skills = [
    ...new Set(
      files.filter((path) => path.startsWith("skills/")).map((path) => path.split("/")[1]),
    ),
  ].sort();
  if (files.some((path) => path.startsWith("runbooks/")))
    errors.push("runbooks/ is obsolete. Store workspace tasks in skills/.");
  if (!skills.length) errors.push("skills/ must contain at least one skill.");
  for (const name of skills) errors.push(...(await validateSkill(name, files, inventory)));
  return errors.length ? fail(ruleId, errors.join("\n")) : pass(ruleId);
}

async function validateSkill(name, files, inventory) {
  const root = `skills/${name}`;
  const skillPath = `${root}/SKILL.md`;
  const agentPath = `${root}/agents/openai.yaml`;
  const errors = [];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 64)
    errors.push(`${root} must use a lowercase skill name of at most 64 characters.`);
  if (!files.includes(skillPath)) errors.push(`${skillPath} is required.`);
  else {
    try {
      errors.push(...validateSkillDocument(await inventory.readText(skillPath), skillPath, name));
    } catch (error) {
      errors.push(`${skillPath} could not be read: ${error.message}`);
    }
  }
  if (!files.includes(agentPath)) errors.push(`${agentPath} is required.`);
  else {
    try {
      errors.push(...validateAgentMetadata(await inventory.readText(agentPath), agentPath));
    } catch (error) {
      errors.push(`${agentPath} could not be read: ${error.message}`);
    }
  }
  return errors;
}

function validateSkillDocument(content, path, folderName) {
  if (typeof content !== "string") return [`${path} must be text.`];
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  if (!match) return [`${path} must start with YAML frontmatter between --- lines.`];
  const parsed = parseDocument(match[1], { uniqueKeys: true });
  if (parsed.errors.length) return [`${path} has invalid frontmatter: ${parsed.errors[0].message}`];
  const metadata = parsed.toJSON();
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata))
    return [`${path} frontmatter must be a mapping.`];
  const errors = [];
  if (!match[2].trim())
    errors.push(`${path} requires Markdown instructions after the frontmatter.`);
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
  if (/\[TODO:[^\]]*\]/i.test(removeFencedCode(match[2])))
    errors.push(`${path} body must replace TODO placeholders.`);
  return errors;
}

function validateAgentMetadata(content, path) {
  const parsed = parseDocument(content, { uniqueKeys: true });
  if (parsed.errors.length) return [`${path} has invalid YAML: ${parsed.errors[0].message}`];
  const metadata = parsed.toJSON();
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata))
    return [`${path} must contain a YAML mapping.`];
  if (metadata.policy?.allow_implicit_invocation !== false)
    return [`${path} must set policy.allow_implicit_invocation to false.`];
  return [];
}

function removeFencedCode(body) {
  return body.replace(/^\s*(```|~~~)[^\n]*\n[\s\S]*?^\s*\1\s*$/gm, "");
}
