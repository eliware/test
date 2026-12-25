import { expect, jest, test } from "@jest/globals";
import loadYamlDocuments from "../../../../../src/checks/general/E-0.1.0.1.11/load/documents.mjs";

test("parses YAML documents from an injected reader", async () => {
  const read = jest.fn(async () => 'examples: ["An exact sentence."]');
  const documents = await loadYamlDocuments("policy.yaml", read);
  expect(documents).toHaveLength(1);
  expect(documents[0].errors).toEqual([]);
  expect(read).toHaveBeenCalledWith("policy.yaml", "utf8");
});

test("skips a file when reading it fails", async () => {
  await expect(
    loadYamlDocuments("missing.yaml", async () => {
      throw new Error("missing");
    }),
  ).resolves.toEqual([]);
});
