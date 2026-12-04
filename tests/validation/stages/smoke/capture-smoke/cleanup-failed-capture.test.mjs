import { expect, jest, test } from "@jest/globals";
import cleanupFailedSmokeCapture from "../../../../../src/validation/stages/smoke/capture-smoke/cleanup-failed-capture.mjs";
test("removes the partial snapshot and rethrows the capture error", async () => {
  const error = new Error("copy denied");
  const fs = {
    rm: jest.fn(async () => {}),
  };
  await expect(cleanupFailedSmokeCapture("C:/smoke/snapshot", fs, error)).rejects.toBe(error);
  expect(fs.rm).toHaveBeenCalledWith("C:/smoke/snapshot", {
    recursive: true,
    force: true,
  });
});
test("reports the snapshot path when cleanup fails", async () => {
  const error = new Error("copy denied");
  const fs = {
    rm: jest.fn(async () => {
      throw new Error("cleanup denied");
    }),
  };
  await expect(cleanupFailedSmokeCapture("C:/smoke/snapshot", fs, error)).rejects.toMatchObject({
    message: expect.stringContaining(
      "Temporary snapshot may remain at C:/smoke/snapshot: cleanup denied",
    ),
    cause: error,
  });
});
