import { expect, jest, test } from "@jest/globals";
jest.unstable_mockModule("node:fs/promises", () => ({}));
const restoreCapturedSmokePath = (
  await import("../../../../../src/validation/stages/smoke/restore/captured-smoke-path.mjs")
).default;
function mockFs() {
  return {
    cp: jest.fn(),
    mkdir: jest.fn(),
    rm: jest.fn(),
    symlink: jest.fn(),
    writeFile: jest.fn(),
    chmod: jest.fn(),
    lstat: jest.fn(async () => ({
      isSymbolicLink: () => false,
      isDirectory: () => false,
    })),
    unlink: jest.fn(),
  };
}
test("restores a file and its original mode", async () => {
  const fs = mockFs();
  const data = Buffer.from("content");
  await restoreCapturedSmokePath(
    {
      path: "nested/file",
      type: "file",
      data,
      mode: 420,
    },
    fs,
  );
  expect(fs.mkdir).toHaveBeenCalledWith("nested", {
    recursive: true,
  });
  expect(fs.writeFile).toHaveBeenCalledWith("nested/file", data);
  expect(fs.chmod).toHaveBeenCalledWith("nested/file", 420);
});
test("restores a directory from its snapshot", async () => {
  const fs = mockFs();
  fs.lstat.mockResolvedValue({
    isSymbolicLink: () => false,
    isDirectory: () => true,
  });
  await restoreCapturedSmokePath(
    {
      path: "dir",
      type: "directory",
      snapshot: "snapshot/dir",
      mode: 493,
    },
    fs,
  );
  expect(fs.cp).toHaveBeenCalledWith("snapshot/dir", "dir", {
    recursive: true,
    verbatimSymlinks: true,
  });
  expect(fs.chmod).toHaveBeenCalledWith("dir", 493);
});
test("restores a symlink with its original target and type", async () => {
  const fs = mockFs();
  await restoreCapturedSmokePath(
    {
      path: "link",
      type: "symlink",
      target: "target",
      linkType: "junction",
    },
    fs,
  );
  expect(fs.symlink).toHaveBeenCalledWith("target", "link", "junction");
});
