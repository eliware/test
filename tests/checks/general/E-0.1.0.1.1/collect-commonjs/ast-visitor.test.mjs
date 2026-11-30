import { expect, test } from "@jest/globals";
import visitCommonJsAst from "../../../../../src/checks/general/E-0.1.0.1.1/collect-commonjs/ast-visitor.mjs";

test("visits AST nodes and skips location metadata", () => {
  const nodes = [];
  visitCommonJsAst(
    { type: "Program", loc: { ignored: true }, body: [{ type: "Identifier", name: "value" }] },
    (node) => nodes.push(node.type),
  );
  expect(nodes).toEqual(["Program", "Identifier"]);
  expect(() => visitCommonJsAst(null, () => {})).not.toThrow();
});
