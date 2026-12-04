import { expect, jest, test } from "@jest/globals";
import captureSmokeTargetState from "../../../../../src/validation/stages/smoke/capture-smoke/target-state.mjs";
function missingFs() {
  return {
    cp: async () => {},
    lstat: async () => {
      const error = new Error("missing");
      error.code = "ENOENT";
      throw error;
    },
    readFile: async () => Buffer.from(""),
    readlink: async () => "",
    rm: async () => {},
    stat: async () => ({
      isDirectory: () => false,
    }),
  };
}
test("coordinates a snapshot of all requested target paths", async () => {
  const state = await captureSmokeTargetState(
    "C:/consumer",
    "@eliware/test",
    ["eliware-test"],
    missingFs(),
    process.platform,
    "C:/smoke/snapshot",
  );
  expect(state.entries).toHaveLength(8);
  expect(state.entries.every(({ type }) => type === "missing")).toBe(true);
  expect(state.storage).toBe("C:/smoke/snapshot");
  expect(state.targetRoot).toBe("C:/consumer");
  expect(state.packageName).toBe("@eliware/test");
});
test("uses default file system dependencies when a local storage path is supplied", async () => {
  await expect(
    captureSmokeTargetState(
      "C:/no-such-consumer",
      "@eliware/test",
      undefined,
      undefined,
      undefined,
      "C:/smoke/snapshot",
    ),
  ).resolves.toMatchObject({
    storage: "C:/smoke/snapshot",
    entries: expect.any(Array),
  });
});
test("requires snapshot storage inside the smoke workspace", async () => {
  await expect(
    captureSmokeTargetState("C:/consumer", "@eliware/test", [], missingFs()),
  ).rejects.toThrow("Smoke state storage must be inside the smoke workspace.");
});
test("cleans failed snapshots and returns the original filesystem error", async () => {
  const fs = {
    ...missingFs(),
    lstat: async () => {
      throw new Error("read denied");
    },
    rm: jest.fn(async () => {}),
  };
  await expect(
    captureSmokeTargetState(
      "C:/consumer",
      "@eliware/test",
      [],
      fs,
      process.platform,
      "C:/smoke/snapshot",
    ),
  ).rejects.toThrow("read denied");
  expect(fs.rm).toHaveBeenCalledWith("C:/smoke/snapshot", {
    recursive: true,
    force: true,
  });
});
test("rechecks package parents before each snapshot path", async () => {
  let packageParentChecks = 0;
  const fs = {
    ...missingFs(),
    lstat: async (path) => {
      if (
        path.replaceAll("\\", "/") === "C:/consumer/node_modules/@eliware" &&
        ++packageParentChecks === 2
      )
        return {
          isSymbolicLink: () => true,
        };
      const error = new Error("missing");
      error.code = "ENOENT";
      throw error;
    },
  };
  await expect(
    captureSmokeTargetState(
      "C:/consumer",
      "@eliware/test",
      [],
      fs,
      process.platform,
      "C:/smoke/snapshot",
    ),
  ).rejects.toThrow("Cannot safely use a smoke package path through a link");
});
test("reports snapshot location when failed snapshot cleanup also fails", async () => {
  const failed = {
    ...missingFs(),
    lstat: async () => ({
      isSymbolicLink: () => false,
      isDirectory: () => true,
      isFile: () => false,
    }),
    cp: async () => {
      throw new Error("copy denied");
    },
    rm: async () => {
      throw new Error("cleanup denied");
    },
  };
  let failure;
  try {
    await captureSmokeTargetState(
      "C:/consumer",
      "@eliware/test",
      [],
      failed,
      process.platform,
      "C:/smoke/snapshot",
    );
  } catch (error) {
    failure = error;
  }
  expect(failure.message).toMatch(
    /copy denied.*Temporary snapshot may remain at (.+): cleanup denied/u,
  );
  expect(failure.message).toContain("C:/smoke/snapshot");
});
