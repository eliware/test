import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";
import loadRepositoryRecord from "../../../../src/checks/general/E-0.1.0.1.0/load-repository-record.mjs";

const pkg = { name: "@eliware/example" };
const record = {
  id: "E-7",
  repository: "eliware/example",
  description: "An example repository.",
  keywords: ["example"],
  profiles: ["general"],
  exemptions: [],
};
const unavailable = { available: false, record: null, error: null };
const missing = { available: true, record: null, error: null };

function setup(rows) {
  const connection = {
    query: jest.fn().mockResolvedValue([]),
    execute: jest.fn().mockResolvedValue([rows, []]),
    end: jest.fn().mockResolvedValue(undefined),
  };
  const options = {
    readConfig: jest.fn().mockResolvedValue({ host: "example" }),
    connect: jest.fn().mockResolvedValue(connection),
  };
  return { connection, options };
}

let environment;
beforeEach(() => {
  environment = jest.replaceProperty(process, "env", { ...process.env });
  delete process.env.GITHUB_ACTIONS;
});
afterEach(() => environment.restore());

test.each([record, JSON.stringify(record)])("reads a successful record", async (value) => {
  const { connection, options } = setup([{ record: value }]);
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual({
    available: true,
    record,
    error: null,
  });
  expect(connection.query).toHaveBeenCalledWith("SET time_zone = '+00:00'");
  expect(connection.execute).toHaveBeenCalledWith(
    expect.stringContaining("WHERE r.repository = ?"),
    ["eliware/example"],
  );
  expect(connection.end).toHaveBeenCalledTimes(1);
});

test("passes the repository name as a query parameter", async () => {
  const { connection, options } = setup([]);
  const name = "@eliware/example' OR 1=1 --";
  await expect(loadRepositoryRecord("repo", { name }, options)).resolves.toEqual(missing);
  const [query, parameters] = connection.execute.mock.calls[0];
  expect(query).not.toContain("OR 1=1");
  expect(parameters).toEqual(["eliware/example' OR 1=1 --"]);
});

test("skips names outside the scope", async () => {
  const { options } = setup([]);
  await expect(loadRepositoryRecord("repo", {}, options)).resolves.toEqual(missing);
  await expect(loadRepositoryRecord("repo", undefined, options)).resolves.toEqual(missing);
  expect(options.readConfig).not.toHaveBeenCalled();
  await expect(loadRepositoryRecord("repo", {})).resolves.toEqual(missing);
});

test("skips missing settings and connection failures", async () => {
  const { options } = setup([]);
  options.readConfig.mockResolvedValueOnce(null);
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual(unavailable);
  expect(options.connect).not.toHaveBeenCalled();
  options.connect.mockRejectedValueOnce(new Error("private connection details"));
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual(unavailable);
  options.readConfig.mockRejectedValueOnce(new Error("private configuration"));
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual(unavailable);
});

test.each(["query", "execute"])("closes the connection after %s fails", async (method) => {
  const { connection, options } = setup([]);
  connection[method].mockRejectedValueOnce(new Error("private details"));
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual(unavailable);
  expect(connection.end).toHaveBeenCalledTimes(1);
});

test("does not expose cleanup errors", async () => {
  const { connection, options } = setup([]);
  connection.end.mockRejectedValueOnce(new Error("private details"));
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual(missing);
});

test.each([null, {}, [{ record: "not JSON" }], [{ record: {} }], [{}, {}]])(
  "rejects invalid successful results",
  async (rows) => {
    const { connection, options } = setup(rows);
    await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toMatchObject({
      available: true,
      record: null,
      error: expect.stringContaining("SQL repository lookup returned invalid JSON"),
    });
    expect(connection.end).toHaveBeenCalledTimes(1);
  },
);

test.each([undefined, "true"])("uses SQL availability with GITHUB_ACTIONS=%s", async (actions) => {
  if (actions !== undefined) process.env.GITHUB_ACTIONS = actions;
  const { connection, options } = setup([{ record }]);
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual({
    available: true,
    record,
    error: null,
  });
  options.readConfig.mockResolvedValueOnce(null);
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual(unavailable);
  expect(options.connect).toHaveBeenCalledTimes(1);
  options.connect.mockRejectedValueOnce(new Error("private authentication details"));
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual(unavailable);
  connection.execute.mockResolvedValueOnce([[], []]);
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toEqual(missing);
  connection.execute.mockResolvedValueOnce([[{ record: {} }], []]);
  await expect(loadRepositoryRecord("repo", pkg, options)).resolves.toMatchObject({
    available: true,
    record: null,
    error: expect.stringContaining("invalid JSON"),
  });
});
