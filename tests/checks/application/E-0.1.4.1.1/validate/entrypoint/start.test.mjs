import { expect, test } from "@jest/globals";
import validateEntrypointStart from "../../../../../../src/checks/application/E-0.1.4.1.1/validate/entrypoint/start.mjs";

test("allows an absent start script and matches quoted or relative tokens", () => {
  expect(validateEntrypointStart({}, ["bin/a.mjs"])).toEqual([]);
  expect(
    validateEntrypointStart(
      {
        scripts: {
          start: 'node "./bin/a.mjs"',
        },
      },
      ["bin/a.mjs"],
    ),
  ).toEqual([]);
});

test("rejects invalid start values and unmatched tokens", () => {
  expect(validateEntrypointStart({ scripts: { start: 4 } }, ["bin/a.mjs"])).toContain(
    "package.json start must be a command string.",
  );
  for (const start of [
    "node bin/ab.mjs",
    "node bin/a.mjs; echo started",
    "",
    "node bin/../bin/a.mjs",
    "node bin/a.mjs",
  ]) {
    expect(validateEntrypointStart({ scripts: { start } }, [null])).toContain(
      "package.json start must contain a standalone token for a declared entrypoint.",
    );
  }
});

test.each(['node "bin/a.mjs', 'node bin/a.mjs"', "node 'bin/a.mjs", "node bin/a.mjs'"])(
  "rejects a start command with an unmatched quote: %s",
  (start) => {
    expect(validateEntrypointStart({ scripts: { start } }, ["bin/a.mjs"])).toContain(
      "package.json start must contain a standalone token for a declared entrypoint.",
    );
  },
);

test.each(["node \"bin/a.mjs'", "node 'bin/a.mjs\""])(
  "rejects mismatched quote delimiters around an entrypoint: %s",
  (start) => {
    expect(validateEntrypointStart({ scripts: { start } }, ["bin/a.mjs"])).toContain(
      "package.json start must contain a standalone token for a declared entrypoint.",
    );
  },
);

test("rejects noncanonical path separators and traversing aliases", () => {
  expect(
    validateEntrypointStart({ scripts: { start: "node bin\\app.mjs" } }, ["./bin/app.mjs"]),
  ).toContain("package.json start must contain a standalone token for a declared entrypoint.");
  expect(
    validateEntrypointStart({ scripts: { start: "node bin/../bin/app.mjs" } }, ["bin/app.mjs"]),
  ).toContain("package.json start must contain a standalone token for a declared entrypoint.");
});
