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
test("rejects a directory snapshot that exceeds its byte limit", async () => {
  const fs = {
    lstat: jest.fn(async (path) => ({
      isFile: () => path.endsWith("large-file"),
      size: path.endsWith("large-file") ? 256 * 1024 * 1024 + 1 : 0,
    })),
    cp: jest.fn(async (source, _snapshot, { filter }) => {
      await filter(source);
      await filter(join(source, "large-file"));
    }),
  };
  await expect(captureSmokeDirectory("package", "snapshot", fs)).rejects.toThrow(
    "Smoke snapshot exceeds the 268435456 byte limit: package",
  );
});
test("allows a directory snapshot within its byte limit", async () => {
  const fs = {
    lstat: jest.fn(async () => ({
      isFile: () => true,
      size: 1,
    })),
    cp: jest.fn(async (source, _snapshot, { filter }) => {
      await expect(filter(source)).resolves.toBe(true);
    }),
  };
  await expect(captureSmokeDirectory("package", "snapshot", fs)).resolves.toMatchObject({
    path: "package",
    type: "directory",
  });
});
test("rejects a directory snapshot that exceeds its entry limit", async () => {
  const fs = {
    lstat: jest.fn(async () => ({
      isFile: () => false,
      size: 0,
    })),
    cp: jest.fn(async (source, _snapshot, { filter }) => {
      for (let index = 0; index <= 100_000; index += 1) await filter(source);
    }),
  };
  await expect(captureSmokeDirectory("package", "snapshot", fs)).rejects.toThrow(
    "Smoke snapshot exceeds the 100000 entry limit: package",
  );
});
test("propagates directory copy failures", async () => {
  await expect(
    captureSmokeDirectory("package", "snapshot", {
      lstat: async () => ({ mode: 493 }),
      cp: async () => {
        throw new Error("denied");
      },
    }),
  ).rejects.toThrow("denied");
});
