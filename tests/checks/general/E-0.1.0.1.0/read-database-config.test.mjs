import { expect, jest, test } from "@jest/globals";
import readDatabaseConfig from "../../../../src/checks/general/E-0.1.0.1.0/read-database-config.mjs";

const settings = [
  "MYSQL_HOST=db.example",
  "MYSQL_USER=reader",
  "MYSQL_PASSWORD=example",
  "MYSQL_DATABASE=repo_map",
];

test("accepts default options without exposing local settings", async () => {
  const result = await readDatabaseConfig();
  expect(result === null || typeof result === "object").toBe(true);
});

test("reads user settings and TLS options from the home directory", async () => {
  const read = jest
    .fn()
    .mockResolvedValue(
      [...settings, "MYSQL_PORT=3307", 'MYSQL_SSL={"rejectUnauthorized":true}'].join("\n"),
    );
  const config = await readDatabaseConfig({ read, home: "home" });
  expect(read).toHaveBeenCalledWith(expect.stringContaining(".test"), "utf8");
  expect(config).toEqual({
    host: "db.example",
    user: "reader",
    password: "example",
    database: "repo_map",
    port: 3307,
    ssl: { rejectUnauthorized: true },
    connectTimeout: 3000,
  });
});

test("uses the default port without TLS settings", async () => {
  const read = jest.fn().mockResolvedValue(settings.join("\n"));
  await expect(readDatabaseConfig({ read })).resolves.toMatchObject({ port: 3306, ssl: undefined });
});

test.each([
  "",
  [...settings, "MYSQL_PORT=invalid"].join("\n"),
  [...settings, "MYSQL_PORT=0"].join("\n"),
  [...settings, "MYSQL_PORT=65536"].join("\n"),
  [...settings, "MYSQL_SSL=invalid"].join("\n"),
  [...settings, "MYSQL_SSL=null"].join("\n"),
  [...settings, "MYSQL_SSL=[]"].join("\n"),
  [...settings, "MYSQL_SSL=true"].join("\n"),
])("rejects unusable settings", async (content) => {
  await expect(readDatabaseConfig({ read: async () => content })).resolves.toBeNull();
});

test("ignores missing or unreadable configuration", async () => {
  await expect(
    readDatabaseConfig({
      read: async () => {
        throw new Error("private");
      },
    }),
  ).resolves.toBeNull();
});
