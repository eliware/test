import { expect, test } from "@jest/globals";
import { canonicalProfileOrder } from "../../../../../src/validation/shared/conventions/canonical-order-requirements/profiles.mjs";

test("defines the canonical profile order", () => {
  expect(canonicalProfileOrder).toEqual([
    "application",
    "database",
    "cli",
    "discord",
    "web",
    "library",
    "infrastructure",
    "workspace",
    "npm-published",
    "ghcr-published",
    "private",
  ]);
});
