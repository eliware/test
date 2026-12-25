import { expect, jest, test } from "@jest/globals";
import requiredIgnoreCases from "../../../../../../../../src/checks/general/E-0.1.0.1.8/validate/ignore-patterns/required-cases.mjs";
import runRequiredIgnoreProbes from "../../../../../../../../src/checks/general/E-0.1.0.1.8/validate/git/ignore/probes/run-required-probes.mjs";

function ignoredOutput() {
  return requiredIgnoreCases
    .filter(([, shouldIgnore]) => shouldIgnore)
    .map(([path]) => {
      const parts = path.split("/");
      const name = parts.at(-1) === "item.txt" ? parts.at(-2) : parts.at(-1);
      return `.gitignore:1:${name}\t${path}`;
    })
    .join("\n");
}

test("runs one verbose Git probe command and parses ignored paths", async () => {
  const runGit = jest.fn(async () => ({
    stdout: Buffer.from(ignoredOutput()),
  }));
  await expect(runRequiredIgnoreProbes("repo", runGit)).resolves.toEqual({
    errors: [],
    ignored: new Set(requiredIgnoreCases.filter(([, ignore]) => ignore).map(([path]) => path)),
  });
  expect(runGit).toHaveBeenCalledWith(
    "git",
    ["-C", "repo", "check-ignore", "--verbose", "--", ...requiredIgnoreCases.map(([path]) => path)],
    {},
  );
});

test("parses ignored paths from a Git exit-one error", async () => {
  const error = Object.assign(new Error("some paths were not ignored"), {
    code: 1,
    stdout: ignoredOutput(),
  });
  await expect(runRequiredIgnoreProbes("repo", async () => Promise.reject(error))).resolves.toEqual(
    {
      errors: [],
      ignored: new Set(requiredIgnoreCases.filter(([, ignore]) => ignore).map(([path]) => path)),
    },
  );
});

test("reports each probe when Git cannot run or returns an invalid exit code", async () => {
  const unavailable = await runRequiredIgnoreProbes("repo", async () => {
    throw Object.assign(new Error("missing"), { code: "ENOENT" });
  });
  const failed = await runRequiredIgnoreProbes("repo", async () => ({ code: 2 }));
  for (const result of [unavailable, failed]) {
    expect(result.errors).toEqual(
      requiredIgnoreCases.map(([path]) => `Git ignore rules could not be inspected for ${path}.`),
    );
    expect(result.ignored).toEqual(new Set());
  }
});

test("accepts an explicit Git exit code without output", async () => {
  await expect(runRequiredIgnoreProbes("repo", async () => ({ code: 1 }))).resolves.toEqual({
    errors: [],
    ignored: new Set(),
  });
});

test("accepts Git exit one without output", async () => {
  const error = Object.assign(new Error("no matches"), { code: 1 });
  await expect(runRequiredIgnoreProbes("repo", async () => Promise.reject(error))).resolves.toEqual(
    {
      errors: [],
      ignored: new Set(),
    },
  );
});
