import { expect, jest, test } from "@jest/globals";
const validate = jest.fn();
jest.unstable_mockModule(
  "../../../src/checks/general/E-0.1.0.1.17/validate/code/launcher-layout.mjs",
  () => ({
    default: validate,
  }),
);
const run = (await import("../../../src/checks/workspace/E-0.1.2.1.1.mjs")).default;
test("reports workspace layout results", async () => {
  validate.mockResolvedValueOnce([]).mockResolvedValueOnce(["bad layout"]);
  expect((await run({})).status).toBe("pass");
  expect((await run({})).message).toContain("bad layout");
});
