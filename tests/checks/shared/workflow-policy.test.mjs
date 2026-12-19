import { expect, test } from "@jest/globals";
import resolveWorkflowPolicy from "../../../src/checks/shared/workflow-policy.mjs";

test("selects policy from profiles", () => {
  expect(resolveWorkflowPolicy({ eliware: { apply: ["general"] } }).runner).toBe("ubuntu-latest");
  expect(resolveWorkflowPolicy({ eliware: { apply: ["general", "private"] } }).runner).toBe(
    "centos10-node26",
  );
});

test.each([undefined, [], ["general", null], ["general", "general"]])(
  "rejects invalid profiles",
  (apply) => {
    expect(() => resolveWorkflowPolicy({ eliware: { apply } })).toThrow();
  },
);
