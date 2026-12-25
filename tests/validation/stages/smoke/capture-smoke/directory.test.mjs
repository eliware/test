import { expect, jest, test } from "@jest/globals";
import { dirname, join } from "node:path";
import captureSmokeDirectory from "../../../../../src/validation/stages/smoke/capture-smoke/directory.mjs";
test("copies a directory into the supplied smoke snapshot storage", async () => {
  const fs = {
    cp: jest.fn(async () => {}),
    lstat: jest.fn(async () => ({
      isFile: () => false,
      size: 0,
    })),
  };
  const result = await captureSmokeDirectory("C:/consumer/package", "C:/smoke/snapshot", fs);
  expect(result).toMatchObject({
    path: "C:/consumer/package",
    type: "directory",
  });
  expect(dirname(result.snapshot)).toBe(join("C:/smoke/snapshot"));
  expect(result.snapshot.endsWith("-directory")).toBe(true);
  expect(fs.cp).toHaveBeenCalledWith("C:/consumer/package", result.snapshot, {
    recursive: true,
    dereference: false,
    verbatimSymlinks: true,
    filter: expect.any(Function),
  });
});
