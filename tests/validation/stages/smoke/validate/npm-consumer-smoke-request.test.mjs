import { expect, test } from "@jest/globals";
import { resolve } from "node:path";
import { packageJson } from "../../../../../test-fixtures/helpers/smoke-package.mjs";
import validateNpmConsumerSmokeRequest from "../../../../../src/validation/stages/smoke/validate/npm-consumer-smoke-request.mjs";
const root = process.cwd();
const target = resolve(root, "..", "smoke-consumer");
const request = (overrides = {}) =>
  validateNpmConsumerSmokeRequest({
    root,
    target,
    packageJson,
    ...overrides,
  });
test("accepts an absolute caller-selected consumer outside the source checkout", () => {
  expect(request()).toEqual({
    targetRoot: target,
  });
});
test("checks target paths before package publication metadata", () => {
  expect(
    request({
      target: " ",
      packageJson: {
        ...packageJson,
        publishConfig: {},
      },
    }),
  ).toEqual({
    error: "Supply one existing consumer with --target <path>.",
  });
});
test("rejects invalid package publication metadata before smoke setup", () => {
  expect(
    request({
      packageJson: {
        ...packageJson,
        publishConfig: {},
      },
    }),
  ).toEqual({
    error: "Public npm packages must enable npm provenance.",
  });
  expect(
    request({
      packageJson: {
        ...packageJson,
        name: undefined,
        eliware: {
          apply: ["application", "cli", "npm-published"],
        },
        scripts: {
          pack: "eliware-test --pack",
        },
      },
    }),
  ).toEqual({
    error: "Source package name and version are required for tarball smoke.",
  });
});
