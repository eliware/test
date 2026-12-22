import { expect, test } from "@jest/globals";
import captureSmokeSymlink from "../../../../../src/validation/stages/smoke/capture-smoke/symlink.mjs";

test("captures a file link when its target cannot be inspected", async () => {
  const fs = {
    stat: async () => {
      throw new Error("missing target");
    },
    readlink: async () => "target",
  };
  await expect(captureSmokeSymlink("link", fs)).resolves.toEqual({
    path: "link",
    type: "symlink",
    target: "target",
    linkType: "file",
  });
});
test("captures a file link", async () => {
  const fs = { stat: async () => ({ isDirectory: () => false }), readlink: async () => "target" };
  await expect(captureSmokeSymlink("link", fs)).resolves.toMatchObject({ linkType: "file" });
});
