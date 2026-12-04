import { expect, jest, test } from "@jest/globals";
import validateSharedTestLayout from "../../../../src/checks/shared/layout/validate-test-layout.mjs";

test("runs shared test-layout checks and optional profile content checks", async () => {
  const readText = jest.fn(async () => 'test("works", () => {});');
  const validateTestContents = jest.fn(() => []);
  await expect(
    validateSharedTestLayout(
      ["src/widget.mjs", "tests/widget.test.mjs"],
      readText,
      "/repo",
      validateTestContents,
    ),
  ).resolves.toEqual([]);
  expect(readText.mock.calls.filter(([path]) => path.endsWith("widget.test.mjs"))).toHaveLength(1);
  expect(validateTestContents).toHaveBeenCalledWith([
    {
      path: "tests/widget.test.mjs",
      content: 'test("works", () => {});',
      readError: false,
    },
  ]);
});

test("checks common layout without a profile-specific content validator", async () => {
  await expect(validateSharedTestLayout([], async () => "", "/repo")).resolves.toEqual([]);
});
