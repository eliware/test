import { expect, test } from "@jest/globals";
import method from "../../../../../../../src/checks/general/E-0.1.0.1.18/command-patterns/recognize/wrappers/is-wrapped-test-command.mjs";

test("exports one default method", () => {
  expect(typeof method).toBe("function");
});
