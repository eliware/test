import { expect, test } from "@jest/globals";
import validateReleaseNotesDocuments from "../../../../../../../src/checks/general/E-0.1.0.1.13/validate/release/notes/validate.mjs";

test("combines content, tag, and README link validation", async () => {
  const findings = await validateReleaseNotesDocuments({
    root: ".",
    content: "# Release Notes\n\n## 1.0.0 — 2026-01-01\n\n### Changed\n\n- Fixed a bug.\n",
    readme: "## Usage\n\n[Release notes](RELEASE_NOTES.md).",
    packageVersion: "1.0.0",
    runGit: async () => ({ stdout: "v1.0.0\n", stderr: "", exitCode: 0 }),
  });
  expect(findings).toEqual([]);
});
