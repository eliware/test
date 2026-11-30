import { expect, test } from "@jest/globals";
import validateBuildMetadata from "../../../../../src/checks/web/E-0.1.6.1.2/validate/build-metadata.mjs";

test("requires direct webpack packages and the canonical build command", () => {
  expect(validateBuildMetadata()).toEqual([
    "Web applications must directly declare webpack.",
    "Web applications must directly declare webpack-cli.",
    "Web applications must define scripts.build as webpack --config webpack.config.mjs.",
  ]);
  expect(
    validateBuildMetadata({
      dependencies: { webpack: "  ^5.0.0 ", "webpack-cli": "^5.0.0" },
      scripts: { build: "webpack --config webpack.config.mjs" },
    }),
  ).toEqual([]);
});

test("rejects build commands that differ from the required command", () => {
  expect(validateBuildMetadata({ scripts: { build: "vite build" } })).toContain(
    "Web applications must define scripts.build as webpack --config webpack.config.mjs.",
  );
});
