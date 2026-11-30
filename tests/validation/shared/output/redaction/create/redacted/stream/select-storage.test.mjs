import { expect, jest, test } from "@jest/globals";
import selectRedactedStreamStorage from "../../../../../../../../src/validation/shared/output/redaction/create/redacted/stream/select-storage.mjs";

test("selects chunk storage only when the boundary finder supports it", () => {
  const chunks = {};
  const createChunks = jest.fn(() => chunks);
  expect(selectRedactedStreamStorage({ appendText() {} }, createChunks)).toBe(chunks);
  expect(selectRedactedStreamStorage({}, createChunks)).toBeNull();
  expect(selectRedactedStreamStorage({ appendText() {} })).not.toBeNull();
  expect(createChunks).toHaveBeenCalledTimes(1);
});
