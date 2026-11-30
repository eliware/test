import { expect, test } from "@jest/globals";
import parseNpmOutdatedResponse from "../../../../../src/validation/stages/outdated/parse-npm-outdated/response.mjs";

test("parses successful and outdated npm responses", () => {
  expect(parseNpmOutdatedResponse({ code: 0, stdout: '{"alpha":{}}', stderr: "" }, {})).toEqual({
    alpha: {},
  });
  expect(parseNpmOutdatedResponse({ code: 1, stdout: "{}", stderr: "" }, {})).toEqual({});
});

test("rejects process and JSON failures", () => {
  expect(() => parseNpmOutdatedResponse({ code: 2, stdout: "{}", stderr: "" }, {})).toThrow(
    "npm outdated failed with code 2.",
  );
  expect(() => parseNpmOutdatedResponse({ code: 0, stdout: "not-json", stderr: "" }, {})).toThrow(
    "npm outdated returned invalid JSON.",
  );
});
