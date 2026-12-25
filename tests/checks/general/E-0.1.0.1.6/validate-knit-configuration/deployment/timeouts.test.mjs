import { expect, test } from "@jest/globals";
import validateDeploymentTimeout from "../../../../../../src/checks/general/E-0.1.0.1.6/validate-knit-configuration/deployment/timeouts.mjs";
test("accepts optional timeouts within the supported range", () => {
  for (const timeoutMs of [undefined, 1, 1000, 300000])
    expect(validateDeploymentTimeout({ timeoutMs }, "deployment")).toEqual([]);
});
test("rejects invalid timeouts", () => {
  for (const timeoutMs of [0, -1, 300001, 1.5, "1000", null])
    expect(validateDeploymentTimeout({ timeoutMs }, "deployment")).toEqual([
      "deployment timeoutMs must be an integer from 1 to 300000.",
    ]);
});
