import { expect, jest, test } from "@jest/globals";
import removeCapturedPath from "../../../../../src/validation/stages/smoke/restore/remove-captured-path.mjs";

test("removes files and directories with the correct recursion setting", async () => {
  const fs = {
    lstat: jest
      .fn()
      .mockResolvedValueOnce({ isSymbolicLink: () => false, isDirectory: () => false })
      .mockResolvedValueOnce({ isSymbolicLink: () => false, isDirectory: () => true }),
    rm: jest.fn(),
  };
  await removeCapturedPath("file", fs);
  await removeCapturedPath("directory", fs);
  expect(fs.rm).toHaveBeenNthCalledWith(1, "file", { recursive: false, force: true });
  expect(fs.rm).toHaveBeenNthCalledWith(2, "directory", { recursive: true, force: true });
});

test("unlinks symbolic paths, ignores missing paths, and propagates other errors", async () => {
  const fs = {
    lstat: jest
      .fn()
      .mockResolvedValueOnce({ isSymbolicLink: () => true })
      .mockRejectedValueOnce(Object.assign(new Error("missing"), { code: "ENOENT" }))
      .mockRejectedValueOnce(new Error("denied")),
    unlink: jest.fn(),
    rm: jest.fn(),
  };
  await removeCapturedPath("link", fs);
  await expect(removeCapturedPath("missing", fs)).resolves.toBeUndefined();
  await expect(removeCapturedPath("locked", fs)).rejects.toThrow("denied");
  expect(fs.unlink).toHaveBeenCalledWith("link");
  expect(fs.rm).not.toHaveBeenCalled();
});
