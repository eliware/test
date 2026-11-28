import { expect, test } from "@jest/globals";
import selectJestPolicyFiles from "../../../../../../../src/checks/application/E-0.1.4.1.3/validate/jest/source/select-policy-files.mjs";

test("selects source, configuration, and package policy files", () => {
  expect(
    selectJestPolicyFiles([
      "package.json",
      "src/app.mjs",
      "config/jest.config.js",
      "assets/logo.svg",
    ]),
  ).toEqual(["package.json", "src/app.mjs", "config/jest.config.js"]);
});
