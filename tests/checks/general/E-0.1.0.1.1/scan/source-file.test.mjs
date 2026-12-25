import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";

const readFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readFile }));
const scanSourceFile = (
  await import("../../../../../src/checks/general/E-0.1.0.1.1/scan/source-file.mjs")
).default;

test("reads and scans one maintained module", async () => {
  readFile.mockResolvedValue("const value = require('fs');");
  await expect(scanSourceFile("/repo", "index.mjs", null)).resolves.toEqual([
    "index.mjs: require()",
  ]);
  expect(readFile).toHaveBeenCalledWith(join("/repo", "index.mjs"), "utf8");
});

test("uses the injected repository parser and returns syntax findings", async () => {
  const parseAst = jest.fn().mockRejectedValue(new Error("invalid syntax"));
  const read = jest.fn();
  await expect(scanSourceFile("/repo", "index.js", parseAst, read)).resolves.toEqual([
    "index.js: invalid module syntax (invalid syntax)",
  ]);
  expect(parseAst).toHaveBeenCalledWith("/repo", "index.js", expect.any(Object));
  expect(read).not.toHaveBeenCalled();
});
