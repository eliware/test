import { expect, test } from "@jest/globals";
import readCachedFileContent from "../../../../../../src/validation/shared/repository/create-repository/file/read-cache.mjs";

test("reuses cached content when file versions match", async () => {
  const content = Buffer.from("cached");
  const stat = async () => ({ dev: 0, ino: 0, size: 6, mtimeNs: 1n, ctimeNs: 1n });
  const result = await readCachedFileContent(
    "file",
    { content, version: "0:0:6:1:1" },
    async () => Buffer.from("new"),
    stat,
  );
  expect(result.content).toBe(content);
});
