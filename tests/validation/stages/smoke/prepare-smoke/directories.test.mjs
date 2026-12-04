import { expect, test } from "@jest/globals";
import { join } from "node:path";
import prepareSmokeDirectories from "../../../../../src/validation/stages/smoke/prepare-smoke/directories.mjs";

test("prepares the recovery state and pack directory", async () => {
  const calls = [];
  const result = await prepareSmokeDirectories(
    "C:/temp/workspace",
    { targetRoot: "C:/repo" },
    async (options) => {
      calls.push(options.snapshotDirectory);
      return { storage: "snapshot" };
    },
    async (path) => calls.push(path),
  );
  expect(result).toEqual({
    packDirectory: join("C:/temp/workspace", "pack"),
    state: { storage: "snapshot" },
  });
  expect(calls).toEqual([join("C:/temp/workspace", "snapshot"), join("C:/temp/workspace", "pack")]);
});
