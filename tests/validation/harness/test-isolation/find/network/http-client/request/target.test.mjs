import { expect, test } from "@jest/globals";
import isUnmockedRemoteRequest from "../../../../../../../../src/validation/harness/test-isolation/find/network/http-client/request/target.mjs";

test("flags remote requests from known and injected clients", () => {
  expect(
    isUnmockedRemoteRequest(
      { object: { type: "Identifier", name: "client" } },
      ["https://example.com"],
      "http",
    ),
  ).toBe(true);
  expect(
    isUnmockedRemoteRequest(
      { object: { type: "Identifier", name: "client" } },
      ["https://example.com"],
      undefined,
    ),
  ).toBe(false);
});
