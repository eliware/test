import { expect, test } from "@jest/globals";
import {
  markdownFormattedProjectNames,
  markdownTechnicalIdentifiers,
} from "../../../../test-fixtures/conventions/issue-266.mjs";
import run from "../../../../src/checks/general/E-0.1.0.1.19.mjs";
import checkMarkdownNames from "../../../../src/checks/general/E-0.1.0.1.19/check-markdown-names.mjs";

function createContext(content, packageName = "@eliware/checkd") {
  return {
    packageJson: { name: packageName },
    repositoryInventory: {
      files: async () => ["README.md"],
      readText: async () => content,
    },
  };
}

test("preserves technical identifiers and reports prose lines after emoji and code blocks", async () => {
  await expect(
    run(createContext(markdownTechnicalIdentifiers), { readConfig: async () => null }),
  ).resolves.toMatchObject({
    status: "fail",
    message:
      'README.md:1: "Eliware" should be "eliware".\n' +
      'README.md:6: "Eliware" should be "eliware".',
  });
});

test("checks emphasized project references without changing their formatting", async () => {
  await expect(
    run(createContext(markdownFormattedProjectNames, "@eliware/test"), {
      readConfig: async () => null,
    }),
  ).resolves.toMatchObject({
    status: "fail",
    message:
      'README.md:1: "@eliware/Test" should be "@eliware/test".\n' +
      'README.md:2: "@eliware/Test" should be "@eliware/test".',
  });
});

test("accepts current package references when SQL configuration is unavailable", async () => {
  await expect(
    run(createContext("@eliware/checkd\n@eliware/Network\n"), { readConfig: async () => null }),
  ).resolves.toMatchObject({ status: "pass" });
});

test("checks inline and reference labels against known GitHub destinations", () => {
  const content =
    "[Storage](https://github.com/eliware/storage)\n" +
    '[@Eliware/Network](<https://github.com/eliware/network> "Network")\n' +
    "[Storage][store]\n[store]: https://github.com/eliware/storage\n" +
    "[network](bad URL) [Network](https://github.com/eliware/network/issues)\n" +
    "[Network](https://github.com/other/network) [not a project](https://github.com/eliware/network)\n";
  expect(checkMarkdownNames("README.md", content, new Set(["network", "storage"]))).toEqual([
    'README.md:1: "Storage" should be "storage".',
    'README.md:2: "@Eliware/Network" should be "@eliware/network".',
    'README.md:3: "Storage" should be "storage".',
  ]);
});

test("checks company spelling in visible labels and preserves exact required text", () => {
  expect(
    checkMarkdownNames(
      "README.md",
      "[Eliware](https://example.com)\n[MIT © eliware](LICENSE)\nRuns Eliware checks.\n",
      new Set(),
      "Runs Eliware checks.",
    ),
  ).toEqual(['README.md:1: "Eliware" should be "eliware".']);
  expect(checkMarkdownNames("README.md", "[MIT © Eliware](LICENSE)\n", new Set())).toEqual([
    'README.md:1: "Eliware" should be "eliware".',
  ]);
});

test("accepts canonical labels and leaves unrelated text and links alone", () => {
  expect(
    checkMarkdownNames(
      "guide.md",
      "[storage](https://github.com/eliware/storage) [storage] @other/storage Storage capacity.\n",
      new Set(["storage"]),
    ),
  ).toEqual([]);
});
