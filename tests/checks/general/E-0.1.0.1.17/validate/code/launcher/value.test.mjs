import { expect, test } from "@jest/globals";
import subject from "../../../../../../../src/checks/general/E-0.1.0.1.17/validate/code/launcher/value.mjs";

import { parse } from "@babel/parser";
test("checks forwarded values and imported calls", () => {
  const expression = (text) => parse(text, { sourceType: "module" }).program.body[0].expression;
  const state = { called: false };
  const check = (text) => subject(expression(text), new Set(["run"]), new Set(["args"]), state);
  expect(check("run(process.argv.slice(2), args)")).toBe(true);
  expect(state.called).toBe(true);
  expect(check("unknown()")).toBe(false);
  expect(check("run(unknown())")).toBe(false);
});
