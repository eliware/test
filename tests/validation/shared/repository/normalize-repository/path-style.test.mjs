import { expect, test } from "@jest/globals";
import getRepositoryPathStyle from "../../../../../src/validation/shared/repository/normalize-repository/path-style.mjs";

test("rejects mixed absolute path styles", () => {
  expect(getRepositoryPathStyle("/repo", "C:/repo/test.mjs")).toBeNull();
  expect(getRepositoryPathStyle("C:/repo", "/repo/test.mjs")).toBeNull();
});
