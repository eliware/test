import { expect, test } from "@jest/globals";
import subject from "../../../../../../src/validation/shared/conventions/validate/canonical-order-document/nested.mjs";

test("checks nested maps and exact values", () => {
  const errors = [];
  subject(
    { group: { item: { type: 3, extra: true } } },
    {
      nestedMaps: { group: { item: ["type", "missing"] } },
      nestedTypes: { group: { item: { type: "text" } } },
      nestedValues: { group: { item: { type: "expected" } } },
    },
    "example.yaml",
    errors,
  );
  expect(errors).toEqual([
    "example.yaml.orders.group.item.type must be text.",
    "example.yaml.orders.group.item.missing is required.",
    "example.yaml.orders.group.item.extra is not supported.",
    "example.yaml.orders.group.item.type must equal expected.",
  ]);
});
