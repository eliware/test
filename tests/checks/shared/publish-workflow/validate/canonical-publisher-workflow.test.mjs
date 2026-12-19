import { expect, test } from "@jest/globals";
import validateCanonicalPublisherWorkflowBase from "../../../../../src/checks/shared/publish-workflow/validate/canonical-publisher-workflow.mjs";
const validateCanonicalPublisherWorkflow = (inventory, profile, read) =>
  validateCanonicalPublisherWorkflowBase(inventory, profile, read, {
    eliware: { apply: ["general"] },
  });

test("selects the private GHCR template", async () => {
  const read = (url) => {
    expect(url.pathname).toMatch(/ghcr-private\.yaml$/u);
    return ghcrWorkflow;
  };
  await expect(
    validateCanonicalPublisherWorkflowBase(
      inventory({ files: [".github/workflows/ghcr.yaml"], text: ghcrWorkflow }),
      "ghcr-published",
      read,
      { eliware: { apply: ["general", "private"] } },
    ),
  ).resolves.toEqual([]);
});
test("does not expose malformed template contents in diagnostics", async () => {
  const result = await validateCanonicalPublisherWorkflow(
    inventory({ files: [".github/workflows/ghcr.yaml"] }),
    "ghcr-published",
    () => "token: [synthetic-secret",
  );
  expect(result).toEqual([
    ".github/workflows/ghcr.yaml or its bundled template could not be inspected.",
  ]);
});
const workflowPath = ".github/workflows/npm.yaml";
const canonicalPath = new URL("../../../../../specs/workflows/npm.yaml", import.meta.url);
const npmWorkflow = `jobs:\n  validate:\n    permissions:\n      contents: read\n  publish:\n    permissions:\n      contents: read\n      id-token: write\n`;
const ghcrWorkflow = `jobs:\n  publish:\n    permissions:\n      packages: write\n    steps:\n      - uses: docker/login-action@v4\n        with:\n          registry: ghcr.io\n          username: \${{ github.actor }}\n          password: \${{ secrets.GITHUB_TOKEN }}\n      - uses: docker/build-push-action@v7\n`;
function inventory({ files = [workflowPath], text = npmWorkflow } = {}) {
  return {
    files: async () => files,
    readText: async () => text,
  };
}
test("accepts exact canonical workflow bytes", async () => {
  await expect(
    validateCanonicalPublisherWorkflow(inventory(), "npm-published", () => npmWorkflow),
  ).resolves.toEqual([]);
});
test.each([`${npmWorkflow}\r`, npmWorkflow.trimEnd(), `${npmWorkflow} `])(
  "rejects a byte difference in the canonical workflow: %p",
  async (text) => {
    await expect(
      validateCanonicalPublisherWorkflow(
        inventory({
          text,
        }),
        "npm-published",
        () => npmWorkflow,
      ),
    ).resolves.toEqual([
      ".github/workflows/npm.yaml must match the bundled Eliware Test file specs/workflows/npm.yaml byte for byte.",
    ]);
  },
);
test("resolves each canonical file from the workflow ordering document", async () => {
  const read = (url) => {
    expect(url.href).toBe(canonicalPath.href);
    return npmWorkflow;
  };
  await expect(
    validateCanonicalPublisherWorkflow(inventory(), "npm-published", read),
  ).resolves.toEqual([]);
  await expect(
    validateCanonicalPublisherWorkflow(
      inventory({
        files: [".github/workflows/ghcr.yaml"],
        text: ghcrWorkflow,
      }),
      "ghcr-published",
      (url) => {
        expect(url.pathname).toMatch(/specs\/workflows\/ghcr\.yaml$/u);
        return ghcrWorkflow;
      },
    ),
  ).resolves.toEqual([]);
});
test("rejects a GHCR canonical workflow without registry authentication", async () => {
  const invalidWorkflow = `jobs:\n  publish:\n    permissions:\n      packages: read\n    steps: []\n`;
  await expect(
    validateCanonicalPublisherWorkflow(
      inventory({
        files: [".github/workflows/ghcr.yaml"],
        text: invalidWorkflow,
      }),
      "ghcr-published",
      () => invalidWorkflow,
    ),
  ).resolves.toEqual([
    "specs/workflows/ghcr.yaml publish job must grant packages: write.",
    "specs/workflows/ghcr.yaml publish job must log in with docker/login-action@v4.",
  ]);
});
test("reports missing files, unavailable inventories, and read errors", async () => {
  await expect(
    validateCanonicalPublisherWorkflow(
      inventory({
        files: [],
      }),
      "npm-published",
      () => "",
    ),
  ).resolves.toEqual([".github/workflows/npm.yaml is required."]);
  await expect(validateCanonicalPublisherWorkflow({}, "npm-published")).resolves.toEqual([
    ".github/workflows/npm.yaml could not be inspected.",
  ]);
  await expect(
    validateCanonicalPublisherWorkflow(
      {
        files: async () => [workflowPath],
        readText: async () => "",
      },
      "npm-published",
      () => {
        throw new Error("denied");
      },
    ),
  ).resolves.toEqual([
    ".github/workflows/npm.yaml or its bundled template could not be inspected.",
  ]);
  await expect(validateCanonicalPublisherWorkflow(inventory(), "unknown")).resolves.toEqual([
    "Unsupported publisher profile: unknown.",
  ]);
});
