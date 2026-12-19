import { expect, test } from "@jest/globals";
import hasWorkspaceCode from "../../../../../../src/checks/general/E-0.1.0.1.17/validate/code/has-code.mjs";

test.each(["src", "tests", "scripts", "scripts/run.mjs"])("detects %s", (path) => {
  expect(hasWorkspaceCode([{ path }])).toBe(true);
});
test("allows documentation and standard validation scripts", () => {
  expect(
    hasWorkspaceCode([{ path: "skills/example/SKILL.md" }], {
      scripts: { test: "eliware-test", lint: "eliware-test --lint" },
    }),
  ).toBe(false);
  expect(hasWorkspaceCode([])).toBe(false);
});
test.each([
  { report: "node scripts/report.mjs" },
  { test: "node scripts/report.mjs" },
  { test: "node src/main.mjs" },
  { test: "node -e 'work()'" },
  { test: "node --eval 'work()'" },
  { report: null },
])("detects custom script code", (scripts) => {
  expect(hasWorkspaceCode([], { scripts })).toBe(true);
});
