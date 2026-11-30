import { expect, jest, test } from "@jest/globals";
import restoreSmokeTargetEntry from "../../../../../../src/validation/stages/smoke/restore/smoke-target-entry/entry.mjs";

test("restores a captured target entry", async () => {
  const fs = {
    lstat: jest.fn(async () => {
      throw Object.assign(new Error("missing"), { code: "ENOENT" });
    }),
    rm: jest.fn(),
    mkdir: jest.fn(),
    cp: jest.fn(),
    symlink: jest.fn(),
    writeFile: jest.fn(),
    chmod: jest.fn(),
    unlink: jest.fn(),
  };
  await expect(
    restoreSmokeTargetEntry({}, { path: "file.txt", type: "missing" }, fs),
  ).resolves.toBeUndefined();
});
