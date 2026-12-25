import { expect, jest, test } from "@jest/globals";

jest.unstable_mockModule(
  "../../../src/checks/general/E-0.1.0.1.0/read-database-config.mjs",
  () => ({
    default: jest.fn(async () => null),
  }),
);

const { ruleId, default: run } = await import("../../../src/checks/general/E-0.1.0.1.19.mjs");

function createContext(files, contents, packageName = "@eliware/checkd") {
  return {
    packageJson: { name: packageName },
    repositoryInventory: {
      files: jest.fn(async () => files),
      readText: jest.fn(async (file) => contents[file]),
    },
  };
}

function createDatabase(rows) {
  const connection = {
    execute: jest.fn(async () => [rows, []]),
    end: jest.fn(async () => undefined),
  };
  const dependencies = {
    readConfig: jest.fn(async () => ({ host: "database" })),
    connect: jest.fn(async () => connection),
  };
  return { connection, dependencies };
}

test("rejects mixed-case scoped names and a matching GitHub link label", async () => {
  const context = createContext(["README.md"], {
    "README.md":
      "@Eliware/Test\n@eliware/Network\n[Storage](https://github.com/eliware/storage)\n" +
      "[@Eliware/Network](https://github.com/eliware/network)\n",
  });
  const { connection, dependencies } = createDatabase([
    { repository: "eliware/test" },
    { repository: "eliware/network" },
    { repository: "eliware/storage" },
  ]);
  await expect(run(context, dependencies)).resolves.toEqual({
    ruleId,
    status: "fail",
    message:
      'README.md:1: "@Eliware/Test" should be "@eliware/test".\n' +
      'README.md:2: "@eliware/Network" should be "@eliware/network".\n' +
      'README.md:3: "Storage" should be "storage".\n' +
      'README.md:4: "@Eliware/Network" should be "@eliware/network".',
  });
  expect(connection.execute).toHaveBeenCalledTimes(1);
  expect(connection.execute.mock.calls[0][0]).toContain("SELECT repository FROM repositories");
  expect(connection.end).toHaveBeenCalledTimes(1);
});

test("accepts lowercase names, ambiguous words, and third-party names", async () => {
  const context = createContext(["README.md", "notes.txt"], {
    "README.md":
      "@eliware/test\n@eliware/network\nTest the backup.\nNetwork connectivity failed.\n" +
      "Storage capacity is low.\nUpdater settings.\nSend notifications to Discord.\n" +
      "[Discord](https://discord.com/)\n" +
      "[storage](https://github.com/eliware/storage)\n" +
      "[@eliware/network](https://github.com/eliware/network)\n",
    "notes.txt": "This text file does not enter Markdown validation.",
  });
  const { dependencies } = createDatabase([
    { repository: "eliware/test" },
    { repository: "eliware/network" },
    { repository: "eliware/storage" },
    { repository: "eliware/updater" },
    { repository: "eliware/discord" },
  ]);
  await expect(run(context, dependencies)).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});

test("accepts ambiguous names when the current package name is a common word", async () => {
  const context = createContext(
    ["README.md"],
    {
      "README.md":
        "Test the backup.\nNetwork connectivity failed.\nStorage capacity is low.\nUpdater settings.\n",
    },
    "@eliware/test",
  );
  const { dependencies } = createDatabase([
    { repository: "eliware/test" },
    { repository: "eliware/network" },
    { repository: "eliware/storage" },
    { repository: "eliware/updater" },
  ]);
  await expect(run(context, dependencies)).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});

test("preserves code, mixed-case URLs, identifiers, and unrelated substrings", async () => {
  const context = createContext(["README.md"], {
    "README.md":
      "`@Eliware/Test` and `Eliware`\n```text\n@eliware/Network\nEliware\n```\n" +
      "https://example.com/Eliware/Test\nELIWARE_ID\nMyEliwareThing\nDiscord\n",
  });
  const { dependencies } = createDatabase([{ repository: "eliware/test" }]);
  await expect(run(context, dependencies)).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});

test("preserves the exact package description required in the README", async () => {
  const description = "Runs Eliware checks.";
  const context = createContext(["README.md"], { "README.md": `${description}\nEliware\n` });
  context.packageJson.description = description;
  const { dependencies } = createDatabase([]);
  await expect(run(context, dependencies)).resolves.toMatchObject({ status: "fail" });
  context.repositoryInventory.readText.mockResolvedValue("Eliware\n");
  await expect(run(context, dependencies)).resolves.toMatchObject({
    status: "fail",
    message: 'README.md:1: "Eliware" should be "eliware".',
  });
});

test("checks the current package name during SQL fallback", async () => {
  const context = createContext(["README.md"], { "README.md": "Eliware\n" });
  const dependencies = { readConfig: jest.fn(async () => null) };
  await expect(run(context, dependencies)).resolves.toMatchObject({
    status: "fail",
    message: 'README.md:1: "Eliware" should be "eliware".',
  });
  context.repositoryInventory.readText.mockResolvedValue("@eliware/Checkd");
  await expect(run(context, dependencies)).resolves.toMatchObject({
    status: "fail",
    message: 'README.md:1: "@eliware/Checkd" should be "@eliware/checkd".',
  });
});

test("uses a hyphenated name found in SQL and deduplicates results", async () => {
  const context = createContext(["README.md", "docs/guide.md"], {
    "README.md": "@eliware/qa-tools\n",
    "docs/guide.md": "@eliware/QA-Tools\n",
  });
  const { connection, dependencies } = createDatabase([
    { repository: "eliware/qa-tools" },
    { repository: "eliware/qa-tools" },
    { repository: "another/qa-tools" },
  ]);
  await expect(run(context, dependencies)).resolves.toMatchObject({
    status: "fail",
    message: 'docs/guide.md:1: "@eliware/QA-Tools" should be "@eliware/qa-tools".',
  });
  expect(connection.execute).toHaveBeenCalledTimes(1);
});

test.each([
  ["missing configuration", { readConfig: jest.fn(async () => null) }],
  [
    "malformed rows",
    {
      connect: jest.fn(async () => ({
        execute: jest.fn(async () => [[{ repository: null }], []]),
        end: jest.fn(async () => undefined),
      })),
    },
  ],
  [
    "database failure",
    {
      connect: jest.fn(async () => {
        throw new Error("private details");
      }),
    },
  ],
  [
    "query failure",
    {
      connect: jest.fn(async () => ({
        execute: jest.fn(async () => {
          throw new Error("private details");
        }),
        end: jest.fn(async () => undefined),
      })),
    },
  ],
])("checks only fallback names after %s", async (_label, overrides) => {
  const { dependencies } = createDatabase([]);
  Object.assign(dependencies, overrides);
  const context = createContext(["README.md"], { "README.md": "Eliware" });
  await expect(run(context, dependencies)).resolves.toMatchObject({
    status: "fail",
    message: 'README.md:1: "Eliware" should be "eliware".',
  });
  context.repositoryInventory.readText.mockResolvedValue("@eliware/Checkd");
  await expect(run(context, dependencies)).resolves.toMatchObject({
    status: "fail",
    message: 'README.md:1: "@eliware/Checkd" should be "@eliware/checkd".',
  });
  context.repositoryInventory.readText.mockResolvedValue("@eliware/Network");
  await expect(run(context, dependencies)).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});

test("falls back after a connection failure without a current package name", async () => {
  const context = createContext(["README.md"], { "README.md": "@eliware/Network" }, "");
  context.packageJson = {};
  const dependencies = {
    readConfig: jest.fn(async () => ({ host: "database" })),
    connect: jest.fn(async () => {
      throw new Error("connection details");
    }),
  };
  await expect(run(context, dependencies)).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});

test("ignores connection cleanup failures after a valid lookup", async () => {
  const context = createContext(["README.md"], { "README.md": "@eliware/test" });
  const { connection, dependencies } = createDatabase([{ repository: "eliware/test" }]);
  connection.end.mockRejectedValue(new Error("private cleanup details"));
  await expect(run(context, dependencies)).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});

test("reports repository inventory and read failures", async () => {
  await expect(run()).resolves.toMatchObject({
    status: "fail",
    message: "Repository Markdown files could not be inspected.",
  });
  await expect(run({ repositoryInventory: {} })).resolves.toMatchObject({
    status: "fail",
    message: "Repository Markdown files could not be inspected.",
  });
  const context = createContext([], {});
  context.repositoryInventory.files.mockRejectedValue(new Error("fixture failure"));
  await expect(run(context, { readConfig: async () => null })).resolves.toMatchObject({
    status: "fail",
    message: "Repository Markdown files could not be inspected: fixture failure",
  });
});

test("uses defaults when package metadata omits a name", async () => {
  const context = createContext(["README.md"], { "README.md": "eliware\n" }, "");
  context.packageJson = {};
  await expect(run(context)).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
  const { dependencies } = createDatabase([{ repository: null }]);
  await expect(run(context, dependencies)).resolves.toEqual({
    ruleId,
    status: "pass",
    message: "",
  });
});
