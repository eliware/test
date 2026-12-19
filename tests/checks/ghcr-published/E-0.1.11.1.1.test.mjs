import { expect, test } from "@jest/globals";
import {
  createGhcrInventory,
  ghcrWorkflow as ubuntu,
  privateGhcrWorkflow as arc,
} from "../../../test-fixtures/ghcr-workflow.mjs";
import { ruleId } from "../../../src/checks/ghcr-published/E-0.1.11.1.1.mjs";
import run from "../../../src/checks/ghcr-published/E-0.1.11.1.1.mjs";
test("checks both bundled templates and rejects changes to private publication", async () => {
  const check = (workflow, profiles) =>
    run({
      repositoryInventory: createGhcrInventory({ workflow }),
      packageJson: { eliware: { apply: ["general", "ghcr-published", ...profiles] } },
    });
  await expect(check(ubuntu, [])).resolves.toMatchObject({ status: "pass" });
  await expect(check(arc, ["private"])).resolves.toMatchObject({ status: "pass" });
  await expect(check(arc, [])).resolves.toMatchObject({ status: "fail" });
  for (const workflow of [
    ubuntu,
    arc.replace("configure-buildx", "true"),
    arc.replace("arc-buildkit", "default"),
    arc.replace("needs: validate", ""),
    arc.replace("packages: write", "packages: read"),
  ])
    await expect(check(workflow, ["private"])).resolves.toMatchObject({ status: "fail" });
});
test("accepts the canonical GHCR workflow through the rule", async () => {
  await expect(
    run({
      repositoryInventory: createGhcrInventory(),
      packageJson: { eliware: { apply: ["general", "ghcr-published"] } },
    }),
  ).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});
test("reports an unavailable repository inventory", async () => {
  await expect(run()).resolves.toMatchObject({
    ruleId,
    status: "fail",
    message: "Repository files could not be inspected.",
  });
});
