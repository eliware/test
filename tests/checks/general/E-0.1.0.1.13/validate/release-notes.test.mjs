import { expect, jest, test } from "@jest/globals";
import validateReleaseNotes from "../../../../../src/checks/general/E-0.1.0.1.13/validate/release-notes.mjs";
import { packageVersion } from "../../../../../test-fixtures/helpers/project-version.mjs";
test("requires readable release notes", async () => {
  await expect(
    validateReleaseNotes({
      repositoryInventory: {
        readText: async () => Promise.reject(new Error("missing")),
      },
    }),
  ).resolves.toEqual(["RELEASE_NOTES.md is required."]);
});
test("reports a missing README link after reading release notes", async () => {
  const inventory = {
    readText: async (path) => (path.endsWith("README.md") ? "" : "# Release Notes\n"),
  };
  await expect(
    validateReleaseNotes({
      root: "repo",
      repositoryInventory: inventory,
    }),
  ).resolves.toContain("README.md Usage must contain a link to RELEASE_NOTES.md.");
});
test("reports an unreadable README as a missing release notes link", async () => {
  const inventory = {
    readText: async (path) => {
      if (path.endsWith("RELEASE_NOTES.md")) return "# Release Notes";
      throw new Error("missing");
    },
  };
  await expect(
    validateReleaseNotes({
      root: "repo",
      repositoryInventory: inventory,
    }),
  ).resolves.toContain("README.md Usage must contain a link to RELEASE_NOTES.md.");
});
test("accepts the current release after verifying full Git tag history", async () => {
  const runGit = jest.fn(async (_command, args) => ({
    stdout: args.includes("--is-shallow-repository") ? "false" : "",
  }));
  const repositoryInventory = {
    readText: async (path) =>
      path.endsWith("RELEASE_NOTES.md")
        ? `# Release Notes\n\n## ${packageVersion} — 2026-10-17\n\n### Added\n\nInitial release.`
        : "## Usage\n\n[Release notes](RELEASE_NOTES.md)",
  };
  await expect(
    validateReleaseNotes(
      {
        packageJson: {
          version: packageVersion,
        },
        repositoryInventory,
      },
      {
        runGit,
      },
    ),
  ).resolves.toEqual([]);
  expect(runGit).toHaveBeenCalledTimes(2);
});
test("uses a context Git runner to verify full tag history", async () => {
  const runGit = jest.fn(async (_command, args) => ({
    stdout: args.includes("--is-shallow-repository") ? "false" : "",
  }));
  const repositoryInventory = {
    readText: async (path) =>
      path.endsWith("RELEASE_NOTES.md")
        ? `# Release Notes\n\n## ${packageVersion} — 2026-10-17\n\n### Added\n\nInitial release.`
        : "## Usage\n\n[Release notes](RELEASE_NOTES.md)",
  };
  await expect(
    validateReleaseNotes({
      packageJson: {
        version: packageVersion,
      },
      repositoryInventory,
      runGit,
    }),
  ).resolves.toEqual([]);
  expect(runGit).toHaveBeenCalledTimes(2);
});
test("requires package metadata without a context", async () => {
  await expect(validateReleaseNotes()).resolves.toContain(
    "package.json.version is required for release-note validation.",
  );
});
