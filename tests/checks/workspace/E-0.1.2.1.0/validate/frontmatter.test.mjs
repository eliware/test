import { expect, test } from "@jest/globals";
import validateFrontmatter from "../../../../../src/checks/workspace/E-0.1.2.1.0/validate/frontmatter.mjs";

test("validates skill frontmatter and returns the Markdown body", () => {
  expect(
    validateFrontmatter(
      "---\nname: deploy\ndescription: Deploy safely.\n---\n# Deploy",
      "skills/deploy/SKILL.md",
      "deploy",
    ),
  ).toEqual({
    body: "# Deploy",
    errors: [],
  });
});

test("reports malformed or invalid skill frontmatter", () => {
  expect(validateFrontmatter("# Deploy", "skill.md", "deploy").errors[0]).toContain(
    "must start with YAML frontmatter",
  );
  expect(validateFrontmatter("---\n[]\n---\nbody", "skill.md", "deploy").errors[0]).toContain(
    "frontmatter must be a mapping",
  );
});
