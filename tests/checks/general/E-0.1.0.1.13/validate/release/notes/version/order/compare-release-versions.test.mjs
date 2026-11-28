import { expect, test } from "@jest/globals";
import compareReleaseVersions from "../../../../../../../../../src/checks/general/E-0.1.0.1.13/validate/release/notes/version/order/compare-release-versions.mjs";

test("compares numeric version parts", () => {
  expect(compareReleaseVersions("15.1.0", "9.99.99")).toBe(1);
  expect(compareReleaseVersions("15.8.0", "15.9.0")).toBe(-1);
  expect(compareReleaseVersions("1.2.3", "1.2.3")).toBe(0);
});
