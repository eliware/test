import { expect, test } from "@jest/globals";
import checkMarkdownNames from "../../../../src/checks/general/E-0.1.0.1.19/check-markdown-names.mjs";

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
      "[Eliware](https://example.com)\n[MIT © Eliware](LICENSE)\nRuns Eliware checks.\n",
      new Set(),
      "Runs Eliware checks.",
    ),
  ).toEqual(['README.md:1: "Eliware" should be "eliware".']);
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
