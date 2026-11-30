import { expect, test } from "@jest/globals";
import formatNpmOutdatedError from "../../../../src/validation/stages/outdated/format-npm-outdated-error.mjs";

test("formats npm process failures with their diagnostic", () => {
  expect(formatNpmOutdatedError("process", { code: 2, stderr: "registry failed" }, {})).toBe(
    "registry failed",
  );
});

test("uses a fallback when npm gives no diagnostic", () => {
  expect(formatNpmOutdatedError("process", { code: 2, stderr: "" }, {})).toBe(
    "npm outdated failed with code 2.",
  );
});

test("labels JSON errors and includes any diagnostic", () => {
  expect(formatNpmOutdatedError("json", { code: 0, stderr: "parse detail" }, {})).toBe(
    "npm outdated returned invalid JSON: parse detail",
  );
  expect(formatNpmOutdatedError("json", { code: 0, stderr: "" }, {})).toBe(
    "npm outdated returned invalid JSON.",
  );
});
