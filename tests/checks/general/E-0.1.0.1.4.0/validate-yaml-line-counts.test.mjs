import { expect, test } from "@jest/globals";
import validateYamlLineCounts from "../../../../src/checks/general/E-0.1.0.1.4.0/validate-yaml-line-counts.mjs";

function createInventory(files) {
  return {
    files: async () => Object.keys(files),
    readText: async (path) => files[path],
  };
}

test("passes when each YAML file has at most 1000 lines", async () => {
  const inventory = createInventory({ "specs/example.yaml": `${"#\n".repeat(999)}#` });
  await expect(validateYamlLineCounts(inventory)).resolves.toEqual([]);
});

test("reports the path and count when a YAML file exceeds 1000 lines", async () => {
  const inventory = createInventory({ "docs/large.yaml": `${"#\n".repeat(1000)}#` });
  await expect(validateYamlLineCounts(inventory)).resolves.toEqual([
    "docs/large.yaml has 1001 lines. limit is 1000.",
  ]);
});

test("ignores non-YAML files", async () => {
  await expect(
    validateYamlLineCounts(createInventory({ "docs/readme.md": "# doc" })),
  ).resolves.toEqual([]);
});

test("reports when repository files cannot be inspected", async () => {
  await expect(validateYamlLineCounts()).resolves.toEqual([
    "YAML line counts could not be inspected.",
  ]);
});

test("reports repository inventory read failures", async () => {
  await expect(
    validateYamlLineCounts({
      files: async () => ["docs/file.yaml"],
      readText: async () => {
        throw new Error("read failed");
      },
    }),
  ).resolves.toEqual(["YAML line counts could not be inspected: read failed"]);
});
