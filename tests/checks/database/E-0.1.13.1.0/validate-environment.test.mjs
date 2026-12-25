import { expect, test } from "@jest/globals";
import validate from "../../../../src/checks/database/E-0.1.13.1.0/validate-environment.mjs";

function context(contents) {
  return {
    root: "/repo",
    repositoryInventory: {
      files: async () => Object.keys(contents),
      readText: async (path) => {
        const key = path.replaceAll("\\", "/").replace(/^.*\/repo\//u, "");
        if (contents[key] === null) throw new Error("read failed");
        return contents[key];
      },
    },
  };
}

test("accepts canonical settings with empty credentials", async () => {
  expect(
    await validate(
      context({
        "src/db.mjs": "const host = env.MYSQL_HOST; const password = process.env.MYSQL_PASSWORD;",
        ".env.example": '# Database settings\nMYSQL_HOST=localhost\nMYSQL_PASSWORD=\nMYSQL_USER=""',
      }),
    ),
  ).toEqual([]);
  expect(
    await validate({
      repositoryInventory: {
        files: async () => [],
        readText: async () => "",
      },
    }),
  ).toEqual([]);
  expect(await validate(context({ "src/main.mjs": "export default 1;" }))).toEqual([]);
  expect(
    await validate(
      context({
        "src/storage.mjs":
          "export default function storage(env) { return env.EVENTS_DB.prepare('SELECT 1'); }",
      }),
    ),
  ).toEqual([]);
});

test("reports aliases, URLs, missing settings and credential values without exposing them", async () => {
  const errors = await validate(
    context({
      "src/db.mjs":
        'const url = "mysql://user:secret@host/db"; const host = env.DB_HOST; const port = env.MYSQL_PORT;',
      ".env.example": "DATABASE_URL=mysql://user:secret@host/db\nMYSQL_PASSWORD=secret",
    }),
  );
  expect(errors.join("\n")).toContain("DB_HOST");
  expect(errors.join("\n")).toContain("database URL literal");
  expect(errors.join("\n")).toContain("DATABASE_URL");
  expect(errors.join("\n")).toContain("MYSQL_PORT");
  expect(errors.join("\n")).toContain("MYSQL_PASSWORD");
  expect(errors.join("\n")).not.toContain("secret");
});

test("reports unreadable or invalid files and missing inventory", async () => {
  expect(await validate()).toHaveLength(1);
  expect(
    await validate(
      context({
        "src/broken.mjs": "const =",
        "bin/missing.mjs": null,
        ".env.example": null,
      }),
    ),
  ).toHaveLength(3);
});

test("rejects duplicate connection variables without exposing values", async () => {
  const errors = await validate(
    context({
      ".env.example": "MYSQL_PASSWORD=sample-secret\nMYSQL_PASSWORD=",
    }),
  );
  expect(errors).toEqual([".env.example declares database setting MYSQL_PASSWORD more than once."]);
  expect(await validate(context({ ".env.example": "PORT=1\nPORT=2" }))).toEqual([]);
});
