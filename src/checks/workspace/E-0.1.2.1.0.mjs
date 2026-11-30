import { parseDocument } from "yaml";
import fail from "../check-result/fail.mjs";
import pass from "../check-result.mjs";
import validateProfileDocumentation from "../../validation/shared/conventions/validate/profile/documentation.mjs";
import validateFrontmatter from "./E-0.1.2.1.0/validate/frontmatter.mjs";
import validateSkillBody from "./E-0.1.2.1.0/validate/body.mjs";

export const ruleId = "E-0.1.2.1.0";
export const repositoryInventoryOptions = { expandedDirectories: ["skills"] };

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
  const frontmatter = validateFrontmatter(content, path, folderName);
  return frontmatter.body === undefined
    ? frontmatter.errors
    : [...frontmatter.errors, ...validateSkillBody(frontmatter.body, path)];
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
