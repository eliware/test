import { expect, test } from "@jest/globals";
import collect from "../../../../src/checks/database/E-0.1.13.1.0/source-keys.mjs";

test("finds static environment references and required key lists", () => {
  const source = `
    const { MYSQL_HOST, ...rest } = process.env;
    const { "MYSQL_HOST": host } = env;
    const port = env.MYSQL_PORT;
    const user = process.env["MYSQL_USER"];
    const password = env["MYSQL_PASSWORD"];
    const required = ["MYSQL_DATABASE", "DATABASE_URL"];
    const ignored = other.MYSQL_HOST;
    const setting = readEnvironment(env, "MYSQL_HOST", 1);
    const requiredList = [, 1];
  `;
  expect(collect(source)).toEqual([
    "DATABASE_URL",
    "MYSQL_DATABASE",
    "MYSQL_HOST",
    "MYSQL_PASSWORD",
    "MYSQL_PORT",
    "MYSQL_USER",
  ]);
  expect(collect("const value = other.name;")).toEqual([]);
});

test("detects database URLs without returning credentials", () => {
  expect(collect('const url = "mysql://user:secret@host/db";')).toEqual(["database URL literal"]);
  expect(collect("const url = `mariadb://${host}/db`;")).toEqual(["database URL literal"]);
  expect(collect("const value = tag`" + String.fromCharCode(92) + "u{invalid}`;")).toEqual([]);
});

test("checks optional environment access and calls", () => {
  const source = `
    const url = process.env?.MYSQL_URL;
    const host = env?.["REPO_MAP_DB_HOST"];
    const user = process?.env?.MYSQL_USER;
    const value = readEnvironment?.(env, "MYSQL_PORT");
  `;
  expect(collect(source)).toEqual(["MYSQL_PORT", "MYSQL_URL", "MYSQL_USER", "REPO_MAP_DB_HOST"]);
});

test("checks computed process environment references", () => {
  const source = `
    const url = process["env"].MYSQL_URL;
    const { MYSQL_USER } = process["env"];
    const host = process?.["env"]?.["MYSQL_HOST"];
    const ignored = process[key].MYSQL_PASSWORD;
    const other = process["other"].MYSQL_PORT;
  `;
  expect(collect(source)).toEqual(["MYSQL_HOST", "MYSQL_URL", "MYSQL_USER"]);
});

test("checks static template keys without resolving dynamic expressions", () => {
  const source = [
    "const url = process.env[`MYSQL_URL`];",
    "const host = process[`env`][`MYSQL_HOST`];",
    "const { [`MYSQL_USER`]: user } = env;",
    "const dynamic = env[`MYSQL_${name}`];",
    "const unknown = process[`en${name}`].MYSQL_PASSWORD;",
  ].join("\n");
  expect(collect(source)).toEqual(["MYSQL_HOST", "MYSQL_URL", "MYSQL_USER"]);
});
