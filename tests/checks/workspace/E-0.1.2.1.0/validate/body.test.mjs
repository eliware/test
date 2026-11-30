import { expect, test } from "@jest/globals";
import validateSkillBody from "../../../../../src/checks/workspace/E-0.1.2.1.0/validate/body.mjs";

test("checks required instructions and ignores TODO examples in fenced code", () => {
  expect(validateSkillBody("", "skill.md")).toContain(
    "skill.md requires Markdown instructions after the frontmatter.",
  );
  expect(validateSkillBody("```text\n[TODO: example]\n```", "skill.md")).toEqual([]);
  expect(validateSkillBody("[TODO: replace]", "skill.md")).toContain(
    "skill.md body must replace TODO placeholders.",
  );
});
