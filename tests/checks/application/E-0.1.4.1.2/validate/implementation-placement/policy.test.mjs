import { expect, test } from "@jest/globals";
import createImplementationPlacementPolicy from "../../../../../../src/checks/application/E-0.1.4.1.2/validate/implementation-placement/policy.mjs";

test("allows profile roots, package validators, and generated paths", () => {
  const isAllowed = createImplementationPlacementPolicy(["web", "discord"], {
    scripts: { validate: "node scripts/validate.mjs" },
  });
  expect(isAllowed("src/main.mjs")).toBe(true);
  expect(isAllowed("scripts/validate.mjs")).toBe(true);
  expect(isAllowed("commands/start.mjs")).toBe(true);
  expect(isAllowed("webpack.config.mjs")).toBe(true);
  expect(isAllowed("node_modules/tool/index.mjs")).toBe(true);
  expect(isAllowed("lib/main.mjs")).toBe(false);
});
test("selects discovery and root-file allowances for active profiles", () => {
  const isAllowed = createImplementationPlacementPolicy(["discord", "web"], {});
  expect(isAllowed("commands/start.mjs")).toBe(true);
  expect(isAllowed("webpack.config.mjs")).toBe(true);
});

test("allows workspace launchers under scripts only for workspaces", () => {
  expect(createImplementationPlacementPolicy(["workspace"], {})("scripts/run.mjs")).toBe(true);
  expect(createImplementationPlacementPolicy(["general"], {})("scripts/run.mjs")).toBe(false);
});
