import { expect, test } from "@jest/globals";
import resolveBinNames from "../../../../../src/validation/stages/smoke/prepare-smoke/bin-names.mjs";

test("uses the unscoped package name for a string bin entry", () => {
  expect(resolveBinNames({ name: "@eliware/example", bin: "bin/cli.mjs" })).toEqual(["example"]);
  expect(resolveBinNames({ bin: "bin/cli.mjs" })).toEqual([]);
  expect(resolveBinNames({ bin: { example: "bin/cli.mjs" } })).toEqual(["example"]);
  expect(resolveBinNames({})).toEqual([]);
});
