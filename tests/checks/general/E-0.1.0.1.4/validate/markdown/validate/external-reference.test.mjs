import { expect, test } from "@jest/globals";
import validateExternalMarkdownReference from "../../../../../../../src/checks/general/E-0.1.0.1.4/validate/markdown/validate/external-reference.mjs";

test("accepts valid external references", () => {
  expect(validateExternalMarkdownReference("README.md", "https://example.com")).toEqual({
    handled: true,
    error: null,
  });
  expect(validateExternalMarkdownReference("README.md", "mailto:help@example.com")).toEqual({
    handled: true,
    error: null,
  });
});

test("reports invalid external references with their document path", () => {
  expect(validateExternalMarkdownReference("README.md", "http://github.com/eliware/test")).toEqual({
    handled: true,
    error: "Documentation link is invalid: http://github.com/eliware/test. in README.md.",
  });
});

test("leaves local references for the local resolver", () => {
  expect(validateExternalMarkdownReference("README.md", "docs/guide.md#setup")).toEqual({
    handled: false,
    error: null,
  });
});
