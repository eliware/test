import { expect, test } from "@jest/globals";
import method from "../../../../../../../src/checks/general/E-0.1.0.1.17/collect/shadowed-jest-names/local-bindings/collect-local-shadowed-jest-names.mjs";

test("exports one default method", () => {
  expect(typeof method).toBe("function");
});
