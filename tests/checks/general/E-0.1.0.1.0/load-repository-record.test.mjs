import { beforeEach, expect, jest, test } from "@jest/globals";
const execute = jest.fn();
jest.unstable_mockModule(
  "../../../../src/validation/shared/process/execute-child-process.mjs",
  () => ({
    default: execute,
  }),
);
const loadRepositoryRecord = (
  await import("../../../../src/checks/general/E-0.1.0.1.0/load-repository-record.mjs")
).default;
const packageJson = { name: "@eliware/example" };
const record = {
  id: "E-7",
  repository: "eliware/example",
  description: "An example repository.",
  keywords: ["example"],
  profiles: ["general"],
  exemptions: [],
};
beforeEach(() => execute.mockReset());
test("queries the preconfigured SQL client and parses a repository record", async () => {
  execute.mockResolvedValue({ code: 0, stdout: JSON.stringify(record), stderr: "" });
  await expect(loadRepositoryRecord("/workspace/example", packageJson)).resolves.toEqual({
    available: true,
    record,
    error: null,
  });
  expect(execute).toHaveBeenCalledWith(
    "mysql",
    expect.arrayContaining([
      "-D",
      "repo_map",
      "-e",
      expect.stringContaining("X'656c69776172652f6578616d706c65'"),
    ]),
    {
      cwd: "/workspace/example",
      maxOutputLength: 1_000_000,
    },
  );
  const [, args] = execute.mock.calls[0];
  expect(args.join(" ")).not.toMatch(/password|credential|host=/iu);
});
test("encodes SQL metacharacters in the repository name as a hex string literal", async () => {
  const name = "@eliware/example\\' ; DROP TABLE repositories; --";
  execute.mockResolvedValue({ code: 0, stdout: "", stderr: "" });
  await loadRepositoryRecord("/workspace/example", { name });
  const [, args] = execute.mock.calls[0];
  const query = args[args.indexOf("-e") + 1];
  const encodedName = Buffer.from(
    "eliware/example\\' ; DROP TABLE repositories; --",
    "utf8",
  ).toString("hex");
  expect(query).toContain(`X'${encodedName}'`);
  expect(query).not.toContain("DROP TABLE");
});
test("skips SQL comparison when the mysql command is unavailable", async () => {
  execute.mockRejectedValue(Object.assign(new Error("not found"), { code: "ENOENT" }));
  await expect(loadRepositoryRecord("repo", packageJson)).resolves.toEqual({
    available: false,
    record: null,
    error: null,
  });
});
test("accepts a missing database record", async () => {
  execute.mockResolvedValue({ code: 0, stdout: "", stderr: "" });
  await expect(loadRepositoryRecord("repo", packageJson)).resolves.toEqual({
    available: true,
    record: null,
    error: null,
  });
});
test("skips SQL comparison when the database connection is unavailable", async () => {
  execute.mockResolvedValue({
    code: 1,
    stdout: "",
    stderr: "ERROR 2002 (HY000): Cannot connect to local MySQL server",
  });
  await expect(loadRepositoryRecord("repo", packageJson)).resolves.toEqual({
    available: false,
    record: null,
    error: null,
  });
  execute.mockResolvedValueOnce({
    code: 1,
    stdout: "",
    stderr: "ERROR 2003 (HY000): Cannot connect to MySQL server",
  });
  await expect(loadRepositoryRecord("repo", packageJson)).resolves.toMatchObject({
    available: false,
  });
});
test("reports query and authentication failures", async () => {
  execute.mockResolvedValue({ code: 1, stdout: "", stderr: "access denied" });
  await expect(loadRepositoryRecord("repo", packageJson)).resolves.toMatchObject({
    available: true,
    error: "SQL repository lookup failed with exit code 1: access denied",
  });
  execute.mockRejectedValueOnce(new Error("spawn denied"));
  await expect(loadRepositoryRecord("repo", packageJson)).resolves.toMatchObject({
    available: true,
    error: "SQL repository lookup failed: spawn denied",
  });
});
test("does not skip database failures that only mention a connection error number", async () => {
  execute.mockResolvedValue({
    code: 1,
    stdout: "",
    stderr: "ERROR 2003 (HY000): invalid response from the connected server",
  });
  await expect(loadRepositoryRecord("repo", packageJson)).resolves.toMatchObject({
    available: true,
    error: expect.stringContaining("SQL repository lookup failed with exit code 1"),
  });
});
test("rejects malformed SQL output", async () => {
  execute.mockResolvedValue({ code: 0, stdout: "not JSON", stderr: "" });
  await expect(loadRepositoryRecord("repo", packageJson)).resolves.toMatchObject({
    available: true,
    error: expect.stringContaining("returned invalid JSON"),
  });
  execute.mockResolvedValueOnce({ code: 0, stdout: "{}", stderr: "" });
  await expect(loadRepositoryRecord("repo", packageJson)).resolves.toMatchObject({
    available: true,
    error: expect.stringContaining("invalid shape"),
  });
});
test("skips lookup when package name cannot identify a repository", async () => {
  await expect(loadRepositoryRecord("repo", { name: "invalid" })).resolves.toEqual({
    available: true,
    record: null,
    error: null,
  });
  await expect(loadRepositoryRecord("repo", undefined)).resolves.toEqual({
    available: true,
    record: null,
    error: null,
  });
  expect(execute).not.toHaveBeenCalled();
});
