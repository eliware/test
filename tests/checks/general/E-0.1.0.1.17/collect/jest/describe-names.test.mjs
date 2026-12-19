import { parse } from "@babel/parser";
import { expect, test } from "@jest/globals";
import collectJestDescribeNames from "../../../../../../src/checks/general/E-0.1.0.1.17/collect/jest/describe-names.mjs";
test("collects Jest describe names and imported aliases", () => {
  const ast = parse('import { describe as suite } from "@jest/globals";', {
    sourceType: "module",
  });
  expect([...collectJestDescribeNames(ast.program)]).toEqual(["describe", "context", "suite"]);
});
