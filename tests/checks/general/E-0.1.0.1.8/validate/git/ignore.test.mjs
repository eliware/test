import { expect, test } from "@jest/globals";
import validateGitIgnore from "../../../../../../src/checks/general/E-0.1.0.1.8/validate/git/ignore.mjs";
import requiredIgnoreCases from "../../../../../../src/checks/general/E-0.1.0.1.8/validate/ignore-patterns/required-cases.mjs";

test("combines ignore rules and Git probe failures", async () => {
  const runGit = async () => ({ stdout: Buffer.from("") });
  const errors = await validateGitIgnore("/repo", runGit, async () => "");
  expect(errors.length).toBeGreaterThan(1);
  expect(requiredIgnoreCases.length).toBeGreaterThan(0);
});
