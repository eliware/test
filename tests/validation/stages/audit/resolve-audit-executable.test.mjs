import { expect, test } from "@jest/globals";
import { join, resolve } from "node:path";
import resolveAuditExecutable from "../../../../src/validation/stages/audit/resolve-audit-executable.mjs";
test("selects npm executable variants", () => {
  expect(resolveAuditExecutable()).toEqual(expect.any(Array));
  expect(
    resolveAuditExecutable({
      env: {},
      execPath: "/node",
    }),
  ).toEqual(["npm", []]);
  expect(
    resolveAuditExecutable({
      env: {
        npm_execpath: "npm-cli.js",
      },
      execPath: process.execPath,
      root: resolve("/repo"),
    }),
  ).toEqual([process.execPath, [join(resolve("/repo"), "npm-cli.js")]]);
});
