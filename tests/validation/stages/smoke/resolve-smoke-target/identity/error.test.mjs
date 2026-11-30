import { expect, test } from "@jest/globals";
import createUntrustedTargetError from "../../../../../../src/validation/stages/smoke/resolve-smoke-target/identity/error.mjs";

test("creates the untrusted target error", () => {
  expect(createUntrustedTargetError()).toEqual(
    new Error(
      "Smoke target directory changed during validation. Refusing access to an untrusted target.",
    ),
  );
});
