import { expect, test } from "@jest/globals";
import isPackEnvironmentFile from "../../../../../src/validation/stages/pack/path-policy/environment-file.mjs";

test.each([".env", ".env.production", ".env.local", ".env.example", ".envrc"])(
  "classifies %s as an environment file",
  (segment) => {
    expect(isPackEnvironmentFile(segment)).toBe(true);
  },
);

test.each([".environment", "env", "example.env"])(
  "keeps %s outside environment-file classification",
  (segment) => {
    expect(isPackEnvironmentFile(segment)).toBe(false);
  },
);
