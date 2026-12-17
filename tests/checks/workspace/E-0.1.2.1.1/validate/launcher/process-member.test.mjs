import { expect, test } from "@jest/globals";
import subject from "../../../../../../src/checks/workspace/E-0.1.2.1.1/validate/launcher/process-member.mjs";

test("recognizes process members", () => {
  const member = {
    type: "MemberExpression",
    computed: false,
    object: { type: "Identifier", name: "process" },
    property: { type: "Identifier", name: "argv" },
  };
  expect(subject(member, "argv")).toBe(true);
  expect(subject(member, "exit")).toBe(false);
  expect(subject(null, "argv")).toBe(false);
});
