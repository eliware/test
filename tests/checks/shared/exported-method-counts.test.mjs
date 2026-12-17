import { expect, test } from "@jest/globals";
import { parse } from "@babel/parser";
import countExportedMethods from "../../../src/checks/shared/exported-method-counts.mjs";

test.each([
  ["export default function run() {}", { total: 1, named: 0 }],
  ["const run = () => {}; export { run as default };", { total: 1, named: 0 }],
  ["export function run() {} export const other = () => {};", { total: 2, named: 2 }],
  ["export const value = 1;", { total: 0, named: 0 }],
])("counts exported methods", (source, expected) => {
  expect(countExportedMethods(parse(source, { sourceType: "module" }).program.body)).toEqual(
    expected,
  );
});
