import { expect, test } from "@jest/globals";
import validateExampleFile from "../../../../src/checks/database/E-0.1.13.1.0/example-file.mjs";

function inventory(text) {
  return { readText: async () => text };
}

test("accepts canonical settings and empty credentials", async () => {
  const result = await validateExampleFile(
    [".env.example"],
    "/repo",
    inventory('MYSQL_HOST=localhost\nMYSQL_PASSWORD=\nMYSQL_USER=""'),
  );
  expect(result.errors).toEqual([]);
  expect(result.example.has("MYSQL_HOST")).toBe(true);
});

test("reports aliases, URLs, credential values, and duplicate settings", async () => {
  const result = await validateExampleFile(
    [".env.example"],
    "/repo",
    inventory("DATABASE_URL=mysql://user:secret@host/db\nMYSQL_PASSWORD=secret\nMYSQL_PASSWORD="),
  );
  expect(result.errors.join("\n")).toContain("DATABASE_URL");
  expect(result.errors.join("\n")).toContain("database URL");
  expect(result.errors.join("\n")).toContain("MYSQL_PASSWORD");
  expect(result.errors.join("\n")).not.toContain("secret");
});

test("reports unreadable files and ignores duplicate unrelated settings", async () => {
  await expect(validateExampleFile([], "/repo", inventory(""))).resolves.toMatchObject({
    errors: [],
  });
  await expect(
    validateExampleFile([".env.example"], "/repo", {
      readText: async () => {
        throw new Error("missing");
      },
    }),
  ).resolves.toMatchObject({
    errors: [".env.example could not be inspected for database settings."],
  });
  const result = await validateExampleFile([".env.example"], "/repo", inventory("PORT=1\nPORT=2"));
  expect(result.errors).toEqual([]);
});
