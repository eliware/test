import { expect, test } from "@jest/globals";
import { ruleId } from "../../../src/checks/general/E-0.1.0.1.18.mjs";
import run from "../../../src/checks/general/E-0.1.0.1.18.mjs";
test("E-0.1.0.1.18 accepts the Eliware Test Jest setup", async () => {
  const result = await run({
    packageJson: {
      name: "@eliware/test",
      eliware: { apply: ["application"] },
      jest: jestConfig(),
    },
    repositoryInventory: {
      files: async () => [],
      readText: async () => "",
    },
  });
  expect(result).toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});
test("E-0.1.0.1.18 rejects low coverage settings", async () => {
  const config = jestConfig();
  config.coverageThreshold.global.lines = 99;
  const result = await run({
    packageJson: {
      name: "app",
      eliware: { apply: ["application"] },
      jest: config,
    },
    repositoryInventory: {
      files: async () => [],
      readText: async () => "",
    },
  });
  expect(result.status).toBe("fail");
  expect(result.message).toContain("lines coverage must be 100 percent");
});
test("E-0.1.0.1.18 uses its default context", async () => {
  await expect(run({ repositoryInventory: { entries: async () => [] } })).resolves.toMatchObject({
    ruleId,
    status: "pass",
  });
});
test("requires inventory and validates code in infrastructure", async () => {
  expect((await run()).status).toBe("fail");
  const context = {
    packageJson: { eliware: { apply: ["infrastructure"] }, jest: jestConfig() },
    repositoryInventory: {
      entries: async () => [{ path: "src/example.mjs" }],
      files: async () => [],
      readText: async () => "",
    },
  };
  expect((await run(context)).status).toBe("pass");
  context.packageJson.eliware.apply = ["library"];
  expect((await run(context)).status).toBe("pass");
});
function jestConfig() {
  return {
    testEnvironment: "node",
    testMatch: ["**/tests/**/*.test.mjs"],
    collectCoverageFrom: ["src/**/*.mjs"],
    coverageReporters: ["text", "json-summary"],
    coverageThreshold: {
      global: {
        branches: 100,
        functions: 100,
        lines: 100,
        statements: 100,
      },
    },
  };
}
