import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";
const readFileSync = jest.fn(() => '{"name":"alpha"}');
jest.unstable_mockModule("node:fs", () => ({ readFileSync }));
const readProfileDocument = (
  await import("../../../../../src/validation/check-discovery/read/profile/document.mjs")
).default;

test("reads and parses one profile document", () => {
  expect(readProfileDocument("C:/profiles", "alpha-semantic.yaml")).toEqual({
    source: "alpha-semantic.yaml",
    document: { name: "alpha" },
  });
  expect(readFileSync).toHaveBeenCalledWith(join("C:/profiles", "alpha-semantic.yaml"), "utf8");
});
