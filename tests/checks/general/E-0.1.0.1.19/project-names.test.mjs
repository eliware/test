import { expect, jest, test } from "@jest/globals";

jest.unstable_mockModule(
  "../../../../src/checks/general/E-0.1.0.1.0/read-database-config.mjs",
  () => ({ default: jest.fn(async () => null) }),
);

const loadProjectNames = (
  await import("../../../../src/checks/general/E-0.1.0.1.19/project-names.mjs")
).default;

function createConnection(rows) {
  const connection = {
    execute: jest.fn(async () => [rows, []]),
    end: jest.fn(async () => undefined),
  };
  return {
    connection,
    dependencies: {
      readConfig: jest.fn(async () => ({ host: "database" })),
      connect: jest.fn(async () => connection),
    },
  };
}

test("loads sorted unique repository names and the current package name", async () => {
  const { connection, dependencies } = createConnection([
    { repository: "eliware/qa-tools" },
    { repository: "eliware/test" },
    { repository: "eliware/qa-tools" },
    { repository: "another/qa-tools" },
  ]);
  await expect(loadProjectNames({ name: "@eliware/Checkd" }, dependencies)).resolves.toEqual(
    new Set(["checkd", "qa-tools", "test"]),
  );
  expect(connection.execute).toHaveBeenCalledWith(
    "SELECT repository FROM repositories WHERE archived_at IS NULL",
  );
  expect(connection.end).toHaveBeenCalledTimes(1);
});

test("uses the current package name when database configuration is missing", async () => {
  const connect = jest.fn();
  await expect(
    loadProjectNames({ name: "@eliware/Checkd" }, { readConfig: async () => null, connect }),
  ).resolves.toEqual(new Set(["checkd"]));
  expect(connect).not.toHaveBeenCalled();
});

test.each([
  [
    "malformed rows",
    async (connection) => connection.execute.mockResolvedValue([[{ repository: null }], []]),
  ],
  [
    "query failure",
    async (connection) => connection.execute.mockRejectedValue(new Error("private details")),
  ],
])("uses the package fallback after %s", async (_label, configureConnection) => {
  const { connection, dependencies } = createConnection([]);
  await configureConnection(connection);
  await expect(loadProjectNames({ name: "@eliware/Checkd" }, dependencies)).resolves.toEqual(
    new Set(["checkd"]),
  );
  expect(connection.end).toHaveBeenCalledTimes(1);
});

test("uses the package fallback after a connection failure", async () => {
  const dependencies = {
    readConfig: async () => ({ host: "database" }),
    connect: async () => {
      throw new Error("private connection details");
    },
  };
  await expect(loadProjectNames({ name: "@eliware/Checkd" }, dependencies)).resolves.toEqual(
    new Set(["checkd"]),
  );
});

test("returns no fallback names when package metadata omits a name", async () => {
  await expect(loadProjectNames({}, { readConfig: async () => null })).resolves.toEqual(new Set());
});

test("keeps a valid lookup when connection cleanup fails", async () => {
  const { connection, dependencies } = createConnection([{ repository: "eliware/test" }]);
  connection.end.mockRejectedValue(new Error("private cleanup details"));
  await expect(loadProjectNames({ name: "@eliware/checkd" }, dependencies)).resolves.toEqual(
    new Set(["checkd", "test"]),
  );
});

test("uses the configured fallback when no database dependencies are injected", async () => {
  await expect(loadProjectNames({ name: "@eliware/Checkd" })).resolves.toEqual(new Set(["checkd"]));
});
