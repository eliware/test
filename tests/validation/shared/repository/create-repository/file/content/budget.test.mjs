import { expect, test } from "@jest/globals";
import createContentBudget from "../../../../../../../src/validation/shared/repository/create-repository/file/content/budget.mjs";

test("evicts oldest completed content when the byte budget is exceeded", () => {
  const old = { content: Buffer.alloc(4), pending: false };
  const fileReads = new Map([["old", old]]);
  const budget = createContentBudget(fileReads, 6);
  budget.cache("old", old, undefined);
  const current = { content: Buffer.alloc(4), pending: false };
  fileReads.set("new", current);
  budget.cache("new", current, undefined);
  expect(fileReads.has("old")).toBe(false);
  expect(fileReads.has("new")).toBe(true);
});
