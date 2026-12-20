import { expect, test } from "@jest/globals";
import cancellationStorage from "../../../../../src/validation/shared/process/run/cancellation.mjs";

test("keeps cancellation state scoped to a validation run", () => {
  const state = { signal: new AbortController().signal };
  expect(cancellationStorage.getStore()).toBeUndefined();
  cancellationStorage.run(state, () => expect(cancellationStorage.getStore()).toBe(state));
  expect(cancellationStorage.getStore()).toBeUndefined();
});
