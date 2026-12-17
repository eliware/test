import { expect, test } from "@jest/globals";
import classify from "../../../../src/checks/database/E-0.1.13.1.0/connection-key.mjs";

test.each([
  ["MYSQL_HOST", "canonical"],
  ["MYSQL_TLS_CA_FILE", "canonical"],
  ["MYSQL_HOSTNAME", "alternate"],
  ["MYSQL_USERNAME", "alternate"],
  ["MYSQL_URL", "alternate"],
  ["DATABASE_URL", "alternate"],
  ["PG_URL", "alternate"],
  ["CONNECTION_URL", "alternate"],
  ["SERVICE_MYSQL_PASSWORD", "alternate"],
  ["MYSQL_SERVICE_HOST", "alternate"],
  ["REPO_MAP_DB_PASSWORD", "alternate"],
  ["CONNECTION_STRING", "alternate"],
  ["MYSQL_CONNECTION_LIMIT", null],
  ["EVENTS_DB", null],
])("classifies connection setting %s", (key, expected) => {
  expect(classify(key)).toBe(expected);
});
