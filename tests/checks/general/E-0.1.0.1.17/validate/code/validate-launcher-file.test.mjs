import { expect, jest, test } from "@jest/globals";
import validateWorkspaceLauncherFile from "../../../../../../src/checks/general/E-0.1.0.1.17/validate/code/validate-launcher-file.mjs";

const sources = ["src/reports/list.mjs"];
const validText = 'import run from "../src/reports/list.mjs"; run(process.argv);';

test("accepts a readable source launcher", async () => {
  const readText = jest.fn(async () => validText);
  await expect(
    validateWorkspaceLauncherFile("scripts/list.mjs", "/repo", sources, readText),
  ).resolves.toBeNull();
  expect(readText).toHaveBeenCalledWith("/repo/scripts/list.mjs");
});

test("rejects unsupported or invalid launcher files", async () => {
  await expect(
    validateWorkspaceLauncherFile("scripts/list.txt", "/repo", sources, async () => "invalid"),
  ).resolves.toContain("must only launch source modules");
  await expect(
    validateWorkspaceLauncherFile(
      "scripts/list.mjs",
      "/repo",
      sources,
      async () => "console.log('bad');",
    ),
  ).resolves.toContain("must only launch source modules");
});

test("reports unreadable launcher files", async () => {
  await expect(
    validateWorkspaceLauncherFile("scripts/list.mjs", "/repo", sources, async () => {
      throw new Error("unreadable");
    }),
  ).resolves.toBe("scripts/list.mjs could not be read as a workspace launcher.");
});
