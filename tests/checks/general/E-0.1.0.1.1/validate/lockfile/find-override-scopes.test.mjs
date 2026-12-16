import { expect, test } from "@jest/globals";
import findOverrideScopes from "../../../../../../src/checks/general/E-0.1.0.1.1/validate/lockfile/find-override-scopes.mjs";

test("tracks ancestor scopes across hoisted dependencies and cycles", () => {
  const packages = {
    "": { devDependencies: { harness: "1", other: "1" } },
    "node_modules/harness": { dependencies: { runner: "1" } },
    "node_modules/other": { dependencies: { runner: "1" } },
    "node_modules/runner": { dependencies: { harness: "1", missing: "1" } },
  };
  const scopes = findOverrideScopes(packages, { harness: { glob: "14" } });
  expect(scopes.get("node_modules/runner")).toContainEqual(["harness"]);
  expect(scopes.get("node_modules/runner")).toContainEqual([]);
});

test("ignores malformed dependency maps and nonobject rules", () => {
  const packages = {
    "": { dependencies: { alpha: "1" }, optionalDependencies: [] },
    "node_modules/alpha": { dependencies: null, peerDependencies: "invalid" },
  };
  expect(findOverrideScopes(packages, { alpha: "1" }).get("node_modules/alpha")).toEqual([[]]);
});

test("accepts missing overrides and null override maps", () => {
  const packages = { "": { dependencies: { alpha: "1" } }, "node_modules/alpha": {} };
  expect(findOverrideScopes(packages).get("node_modules/alpha")).toEqual([[]]);
  expect(findOverrideScopes(packages, null).get("node_modules/alpha")).toEqual([[]]);
});

test("starts a root scope when an ancestor has no matching rule", () => {
  const packages = {
    "": { dependencies: { foo: "1" } },
    "node_modules/foo": { dependencies: { bar: "1" } },
    "node_modules/bar": {},
  };
  const scopes = findOverrideScopes(packages, { foo: { baz: "2" }, bar: { baz: "3" } });
  expect(scopes.get("node_modules/bar")).toEqual([["bar"]]);
});
