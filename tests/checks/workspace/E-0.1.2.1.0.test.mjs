import { test, expect } from "@jest/globals";
import run, {
  repositoryInventoryOptions,
  ruleId,
} from "../../../src/checks/workspace/E-0.1.2.1.0.mjs";

const skill = (
  frontmatter = "name: deploy\ndescription: Deploy one approved component.",
  body = "# Deploy\n\nRun the approved steps.",
) => `---\n${frontmatter}\n---\n${body}`;
const agent =
  "interface:\n  display_name: Deploy\n  short_description: Deploy a component\npolicy:\n  allow_implicit_invocation: false\n";
function inventory(files, contents = {}) {
  return {
    files: async () => [...new Set(["AGENTS.md", ...files])],
    readText: async (path) => {
      if (Object.hasOwn(contents, path)) {
        if (contents[path] instanceof Error) throw contents[path];
        return contents[path];
      }
      if (path.endsWith("/SKILL.md")) return skill();
      if (path.endsWith("/agents/openai.yaml")) return agent;
      if (path === "README.md") return "## Skills\n## Communication\n## Recovery";
      if (path === "AGENTS.md") return "## Workspace\nFollow the workspace rules.";
      return "";
    },
  };
}
const paths = [
  "README.md",
  "AGENTS.md",
  "skills/deploy/SKILL.md",
  "skills/deploy/agents/openai.yaml",
];

test("validates standard skills from the repository inventory", async () => {
  expect(repositoryInventoryOptions).toEqual({ expandedDirectories: ["skills"] });
  await expect(run({ repositoryInventory: inventory(paths) })).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});

test("accepts and rejects local standard skill fixtures", async () => {
  const valid = {
    "skills/example/SKILL.md":
      "---\nname: example\ndescription: Run one approved example task.\n---\n\n# Example task\n\nRun the approved, documented task.\n",
    "skills/example/agents/openai.yaml":
      "interface:\n  display_name: Example task\n  short_description: Run an approved example task\npolicy:\n  allow_implicit_invocation: false\n",
  };
  const invalid = {
    "skills/example/SKILL.md":
      "---\nname: wrong\ndescription: '[TODO: replace this description]'\nextra: unsupported\n---\n\n# Example task\n\n[TODO: replace this instruction]\n",
    "skills/example/agents/openai.yaml": "policy:\n  allow_implicit_invocation: true\n",
  };
  await expect(
    run({ repositoryInventory: inventory(["README.md", ...Object.keys(valid)], valid) }),
  ).resolves.toMatchObject({ status: "pass" });
  const result = await run({
    repositoryInventory: inventory(["README.md", ...Object.keys(invalid)], invalid),
  });
  expect(result.message).toContain("unsupported frontmatter key 'extra'");
  expect(result.message).toContain("name must match its directory 'example'");
  expect(result.message).toContain("description must replace TODO placeholders");
  expect(result.message).toContain("body must replace TODO placeholders");
  expect(result.message).toContain("must set policy.allow_implicit_invocation to false");
});

test("reports missing inventory, read errors, and missing skills", async () => {
  await expect(run()).resolves.toMatchObject({
    status: "fail",
    message: "Repository inventory is required for workspace skill checks.",
  });
  const readFailure = {
    files: async () => {
      throw new Error("blocked");
    },
    readText: async () => "",
  };
  await expect(run({ repositoryInventory: readFailure })).resolves.toMatchObject({
    message: "Workspace files could not be inspected: blocked",
  });
  await expect(run({ repositoryInventory: inventory(["README.md"]) })).resolves.toMatchObject({
    message: expect.stringContaining("skills/ must contain at least one skill."),
  });
  const legacy = await run({
    repositoryInventory: inventory(["README.md", "runbooks/old.yaml"]),
  });
  expect(legacy.message).toContain("runbooks/ is obsolete. Store workspace tasks in skills/.");
});

test("requires skill documents and agent metadata", async () => {
  const result = await run({
    repositoryInventory: inventory(["README.md", "skills/deploy/notes.md"]),
  });
  expect(result.message).toContain("skills/deploy/SKILL.md is required.");
  expect(result.message).toContain("skills/deploy/agents/openai.yaml is required.");
});

test("reports invalid skill metadata, placeholders, and fenced examples", async () => {
  const files = [...paths, "skills/Bad Name/SKILL.md", "skills/Bad Name/agents/openai.yaml"];
  const result = await run({
    repositoryInventory: inventory(files, {
      "skills/deploy/SKILL.md": skill(
        "name: wrong\ndescription: '[TODO: fill this in]'\nextra: yes",
        "[TODO: replace]\n```md\n[TODO: example]\n```",
      ),
      "skills/deploy/agents/openai.yaml": "policy:\n  allow_implicit_invocation: true\n",
      "skills/Bad Name/SKILL.md": "---\nname: Bad Name\ndescription: <bad>\n---\nText",
      "skills/Bad Name/agents/openai.yaml": "policy: [",
    }),
  });
  expect(result.message).toContain("unsupported frontmatter key 'extra'");
  expect(result.message).toContain("name must match its directory 'deploy'");
  expect(result.message).toContain("description must replace TODO placeholders");
  expect(result.message).toContain("body must replace TODO placeholders");
  expect(result.message).not.toContain("TODO: example");
  expect(result.message).toContain("must set policy.allow_implicit_invocation to false");
  expect(result.message).toContain("lowercase skill name");
  expect(result.message).toContain("has invalid YAML");
});

test("handles malformed documents, metadata, reads, and excessive descriptions", async () => {
  const files = [...paths, "skills/broken/SKILL.md", "skills/broken/agents/openai.yaml"];
  const result = await run({
    repositoryInventory: inventory(files, {
      "skills/deploy/SKILL.md": "---\nname: [\n---\nbody",
      "skills/deploy/agents/openai.yaml": "[]",
      "skills/broken/SKILL.md": skill(
        `name: ${"a".repeat(65)}\ndescription: ${"x".repeat(1025)}`,
        "Body",
      ),
      "skills/broken/agents/openai.yaml": "policy:\n  allow_implicit_invocation: false\n",
    }),
  });
  expect(result.message).toContain("skills/deploy/SKILL.md has invalid frontmatter");
  expect(result.message).toContain("has invalid frontmatter");
  expect(result.message).toContain("description must not exceed 1024 characters");
  expect(result.message).toContain("name must use lowercase letters");
  const unreadable = await run({
    repositoryInventory: inventory(paths, {
      "skills/deploy/SKILL.md": new Error("denied"),
      "skills/deploy/agents/openai.yaml": new Error("denied"),
    }),
  });
  expect(unreadable.message).toContain("SKILL.md could not be read: denied");
  expect(unreadable.message).toContain("openai.yaml could not be read: denied");
});

test("validates agent YAML roots and optional policy mappings", async () => {
  const invalid = await run({
    repositoryInventory: inventory(paths, {
      "skills/deploy/agents/openai.yaml": "policy: false\n",
    }),
  });
  expect(invalid.message).toContain("must set policy.allow_implicit_invocation to false");
  const invalidRoot = await run({
    repositoryInventory: inventory(paths, {
      "skills/deploy/agents/openai.yaml": "[]\n",
    }),
  });
  expect(invalidRoot.message).toContain("must contain a YAML mapping");
  const invalidFrontmatter = await run({
    repositoryInventory: inventory(paths, {
      "skills/deploy/SKILL.md": skill("[]", "Text"),
    }),
  });
  expect(invalidFrontmatter.message).toContain("frontmatter must be a mapping");
  const nonText = await run({
    repositoryInventory: inventory(paths, { "skills/deploy/SKILL.md": 12 }),
  });
  expect(nonText.message).toContain("skills/deploy/SKILL.md must be text");
  const missingFields = await run({
    repositoryInventory: inventory(paths, {
      "skills/deploy/SKILL.md": skill("name: ''\ndescription: ''", "Text"),
    }),
  });
  expect(missingFields.message).toContain("requires a non-empty name");
  expect(missingFields.message).toContain("requires a non-empty description");
  const noBody = await run({
    repositoryInventory: inventory(paths, {
      "skills/deploy/SKILL.md": skill(undefined, ""),
    }),
  });
  expect(noBody.message).toContain("requires Markdown instructions after the frontmatter");
});

test("rejects malformed frontmatter delimiters and accepts documented fenced TODO examples", async () => {
  const invalid = await run({
    repositoryInventory: inventory(paths, {
      "skills/deploy/SKILL.md": "# Deploy\nNo frontmatter",
    }),
  });
  expect(invalid.message).toContain("must start with YAML frontmatter");
  const valid = await run({
    repositoryInventory: inventory(paths, {
      "skills/deploy/SKILL.md": skill(undefined, "```text\n[TODO: example]\n```\nDone."),
    }),
  });
  expect(valid.status).toBe("pass");
});
