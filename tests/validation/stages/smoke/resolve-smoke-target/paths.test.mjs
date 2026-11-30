import { expect, test } from "@jest/globals";
import resolveSmokeTargetPaths from "../../../../../src/validation/stages/smoke/resolve-smoke-target/paths.mjs";
test("resolves separate source and target roots", async () => {
  await expect(
    resolveSmokeTargetPaths("source-link", "target-link", async (path) => `/${path}`),
  ).resolves.toEqual({
    sourceRoot: "/source-link",
    targetRoot: "/target-link",
  });
});
test("reports path resolution failures", async () => {
  await expect(
    resolveSmokeTargetPaths("source", "target", async () => {
      throw new Error("missing");
    }),
  ).resolves.toEqual({
    error: "Smoke source and target must both resolve to existing directories.",
  });
});
