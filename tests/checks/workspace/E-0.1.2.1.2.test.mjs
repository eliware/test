import { expect, jest, test } from "@jest/globals";
const validate = jest.fn();
jest.unstable_mockModule(
  "../../../src/checks/application/E-0.1.4.1.3/validate/application/jest/policy.mjs",
  () => ({ default: validate }),
);
const run = (await import("../../../src/checks/workspace/E-0.1.2.1.2.mjs")).default;
test("runs Jest policy only for code workspaces", async () => {
  const context = (paths) => ({
    repositoryInventory: { entries: async () => paths.map((path) => ({ path })) },
  });
  expect((await run(context(["README.md"]))).status).toBe("pass");
  expect(validate).not.toHaveBeenCalled();
  validate.mockResolvedValueOnce(["coverage required"]).mockResolvedValueOnce([]);
  expect((await run(context(["src/main.mjs"]))).message).toContain("coverage required");
  expect((await run(context(["src/main.mjs"]))).status).toBe("pass");
});
