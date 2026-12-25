import { expect, test } from "@jest/globals";
const validateLayout = (
  await import("../../../../../../../src/checks/general/E-0.1.0.1.17/validate/code/launcher/layout.mjs")
).default;

function context(paths, contents = {}) {
  return {
    root: "/repo",
    packageJson: {},
    repositoryInventory: {
      entries: async () => paths.map((path) => ({ path })),
      files: async () => paths,
      readText: async (path) => {
        const key = path.replaceAll("\\", "/").replace("/repo/", "");
        if (!(key in contents)) throw new Error("unreadable");
        return contents[key];
      },
    },
  };
}
test("skips layout for a documentation workspace", async () => {
  expect(await validateLayout(context(["README.md"]))).toEqual([]);
});
test("validates workspace launchers", async () => {
  const paths = ["src/list.mjs", "tests/list.test.mjs", "scripts/list.mjs"];
  expect(
    await validateLayout(
      context(paths, {
        "scripts/list.mjs": 'import list from "../src/list.mjs"; process.exitCode = await list();',
      }),
    ),
  ).toEqual([]);
});

test("uses the current root when none is supplied", async () => {
  const workspace = context(["src/list.mjs", "tests/list.test.mjs"]);
  delete workspace.root;
  expect(await validateLayout(workspace)).toEqual([]);
});

test("requires package scripts to use workspace launchers", async () => {
  const workspace = context(["src/list.mjs", "tests/list.test.mjs", "scripts/list.mjs"], {
    "scripts/list.mjs": 'import list from "../src/list.mjs"; list();',
  });
  workspace.packageJson = {
    scripts: {
      test: "eliware-test",
      list: "node scripts/list.mjs",
      missing: "node scripts/missing.mjs",
      inline: "node -e 'work()'",
      invalid: null,
      chained: "node scripts/list.mjs && node -e 'work()'",
    },
  };
  expect(await validateLayout(workspace)).toEqual([
    "Package script missing must invoke a workspace launcher in scripts/.",
    "Package script inline must invoke a workspace launcher in scripts/.",
    "Package script invalid must invoke a workspace launcher in scripts/.",
    "Package script chained must invoke a workspace launcher in scripts/.",
  ]);
});
test("rejects missing code and invalid or unreadable launchers", async () => {
  const errors = await validateLayout(
    context(["scripts/a.mjs", "scripts/b.txt", "scripts/c.mjs"], {
      "scripts/a.mjs": "console.log('bad');",
      "scripts/b.txt": "invalid",
    }),
  );
  expect(errors).toHaveLength(5);
  expect(errors.join("\n")).toContain("requires source");
  expect(errors.join("\n")).toContain("could not be read");
});
