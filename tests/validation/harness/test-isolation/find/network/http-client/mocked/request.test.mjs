import { expect, test } from "@jest/globals";
import isMockedRequest from "../../../../../../../../src/validation/harness/test-isolation/find/network/http-client/mocked/request.mjs";

test("recognizes module and injected client mocks", () => {
  const callee = {
    object: { type: "MemberExpression", object: { type: "Identifier", name: "client" } },
  };
  expect(isMockedRequest(callee, new Set(["http"]), new Set(), "http")).toBe(true);
  expect(isMockedRequest(callee, new Set(), new Set(["client"]), undefined)).toBe(true);
  expect(isMockedRequest(callee, new Set(), new Set(), undefined)).toBe(false);
});
