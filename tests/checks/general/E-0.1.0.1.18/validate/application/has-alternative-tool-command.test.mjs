import { expect, jest, test } from "@jest/globals";
const recognize = jest.fn();
jest.unstable_mockModule(
  "../../../../../../src/checks/general/E-0.1.0.1.18/command-patterns/recognize/package-script.mjs",
  () => ({
    hasAlternativePackageScriptCommand: recognize,
    default: recognize,
  }),
);
const hasAlternativeToolCommand = (
  await import("../../../../../../src/checks/general/E-0.1.0.1.18/validate/application/has-alternative-tool-command.mjs")
).default;
test("delegates command recognition to the shared package-script recognizer", () => {
  recognize.mockReturnValueOnce(true);
  expect(hasAlternativeToolCommand("example command")).toBe(true);
  expect(recognize).toHaveBeenCalledWith("example command");
});
