import { expect, test } from "@jest/globals";
import parseJavaScriptProse from "../../../../../../src/checks/general/E-0.1.0.1.11/extract/javascript-prose/parse.mjs";

test("parses JavaScript with JSX and returns null for invalid source", () => {
  expect(parseJavaScriptProse("const view = <main />;").program.type).toBe("Program");
  expect(parseJavaScriptProse("const =")).toBeNull();
});
