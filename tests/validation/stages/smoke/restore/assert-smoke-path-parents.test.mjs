import { expect, jest, test } from "@jest/globals";
import { join, resolve } from "node:path";
import assertSmokePathParents from "../../../../../src/validation/stages/smoke/restore/assert-smoke-path-parents.mjs";

function directory() {
  return {
    isDirectory: () => true,
    isSymbolicLink: () => false,
  };
}

test("checks each existing parent between the target root and captured path", async () => {
  const root = resolve("consumer");
  const inspect = jest.fn(async () => directory());
  await assertSmokePathParents(root, join(root, "node_modules", "package", "file"), inspect);
  expect(inspect).toHaveBeenCalledWith(root);
  expect(inspect).toHaveBeenCalledWith(join(root, "node_modules"));
  expect(inspect).toHaveBeenCalledWith(join(root, "node_modules", "package"));
});

test("allows a missing parent that restoration will create", async () => {
  const inspect = jest.fn(async () => {
    throw Object.assign(new Error("missing"), { code: "ENOENT" });
  });
  await expect(
    assertSmokePathParents(resolve("consumer"), "consumer/file", inspect),
  ).resolves.toBeUndefined();
});

test("rejects a target path outside the selected root", async () => {
  const root = resolve("consumer");
  await expect(
    assertSmokePathParents(root, join(root, "..", "outside", "file"), jest.fn()),
  ).rejects.toThrow("outside its target root");
});

test.each([
  ["link", { isDirectory: () => true, isSymbolicLink: () => true }],
  ["non-directory", { isDirectory: () => false, isSymbolicLink: () => false }],
])("rejects a %s parent", async (label, metadata) => {
  const root = resolve("consumer");
  await expect(
    assertSmokePathParents(root, join(root, "file"), async () => metadata),
  ).rejects.toThrow(`Cannot safely restore a smoke path through a ${label}`);
});

test("propagates parent inspection errors other than a missing path", async () => {
  const inspect = jest.fn(async () => {
    throw Object.assign(new Error("denied"), { code: "EACCES" });
  });
  await expect(
    assertSmokePathParents(resolve("consumer"), "consumer/file", inspect),
  ).rejects.toThrow("denied");
});
