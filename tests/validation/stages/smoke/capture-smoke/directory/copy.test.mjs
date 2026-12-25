import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";
import copySmokeDirectory from "../../../../../../src/validation/stages/smoke/capture-smoke/directory/copy.mjs";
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
  await expect(copySmokeDirectory("package", "snapshot", fs)).rejects.toThrow(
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
  await expect(copySmokeDirectory("package", "snapshot", fs)).resolves.toBeUndefined();
  expect(fs.cp).toHaveBeenCalledTimes(1);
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
  await expect(copySmokeDirectory("package", "snapshot", fs)).rejects.toThrow(
    "Smoke snapshot exceeds the 100000 entry limit: package",
  );
});
test("propagates directory copy failures", async () => {
  await expect(
    copySmokeDirectory("package", "snapshot", {
      lstat: async () => ({ mode: 493 }),
      cp: async () => {
        throw new Error("denied");
      },
    }),
  ).rejects.toThrow("denied");
});
