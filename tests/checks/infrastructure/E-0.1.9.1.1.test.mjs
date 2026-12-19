import { expect, test } from "@jest/globals";
import run from "../../../src/checks/infrastructure/E-0.1.9.1.1.mjs";

function context(paths, scripts = {}) {
  return {
    packageJson: { scripts },
    repositoryInventory: {
      entries: async () => paths.map((path) => ({ path })),
      files: async () => paths,
      readText: async () => 'import run from "../src/run.mjs"; run();',
    },
  };
}

test("accepts configuration-only infrastructure and tool aliases", async () => {
  expect((await run(context(["README.md"], { test: "eliware-test" }))).status).toBe("pass");
});

test("checks infrastructure launchers and requires source and tests", async () => {
  const paths = ["src/run.mjs", "tests/run.test.mjs", "scripts/run.mjs"];
  expect((await run(context(paths, { run: "node scripts/run.mjs" }))).status).toBe("pass");
  const result = await run(context(["scripts/run.mjs"], { run: "node scripts/missing.mjs" }));
  expect(result.status).toBe("fail");
  expect(result.message).toContain("requires source");
  expect(result.message).toContain("requires test");
});
