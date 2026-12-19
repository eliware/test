import { expect, test } from "@jest/globals";
import method from "../../../../../../../src/checks/general/E-0.1.0.1.17/is/registered-jest-call/is/skipped-jest-suite-call.mjs";

test("exports one default method", () => {
  expect(typeof method).toBe("function");
});
