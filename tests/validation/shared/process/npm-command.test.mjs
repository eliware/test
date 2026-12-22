import { expect, test } from "@jest/globals";
import { resolve } from "node:path";
import npmCommand from "../../../../src/validation/shared/process/npm-command.mjs";
test("uses npm from PATH when npm_execpath is absent", () => {
  expect(npmCommand("")).toEqual(["npm", []]);
  expect(npmCommand()).toEqual(expect.any(Array));
});
test("uses absolute and relative npm CLI paths", () => {
  expect(npmCommand("/tools/npm-cli.js")).toEqual([process.execPath, ["/tools/npm-cli.js"]]);
  expect(npmCommand("npm-cli.js", process.execPath, "/repo")).toEqual([
    process.execPath,
    [resolve("/repo", "npm-cli.js")],
  ]);
});
