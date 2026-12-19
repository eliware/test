import { expect, test } from "@jest/globals";
import validateLauncher from "../../../../../../src/checks/general/E-0.1.0.1.17/validate/code/launcher.mjs";

const sources = ["src/reports/list.mjs"];
const prefix = 'import run from "../src/reports/list.mjs";\n';
const check = (text) => validateLauncher(text, "scripts/list.mjs", sources);

test.each([
  "process.exitCode = await run(process.argv.slice(2));",
  "const args = process.argv.slice(2); const code = await run(args); process.exit(code);",
  "run(process.argv[2], true, null, 3, 'input');",
  "run(process.argv);",
])("accepts a thin launcher", (body) => {
  expect(check(prefix + body)).toBe(true);
});
test.each([
  "invalid (",
  'import run from "other"; run();',
  'import run from "../../../../workspace/E-0.1.2.1.1/src/missing.mjs"; run();',
  'import "../src/reports/list.mjs";',
  prefix + "let code = run();",
  prefix + "const { code } = run();",
  prefix + "const code = unknown;",
  prefix + "process.exitCode += run();",
  prefix + "other = run();",
  prefix + "process.exit();",
  prefix + "process.exit(unknown);",
  prefix + "function main() { return run(); }",
  prefix + "if (true) run();",
  prefix + "run(unknown());",
  prefix + "run(process.argv[foo]);",
  prefix + "run(process.argv.map(x => x));",
  prefix + "const x = process.argv.slice(2);",
  prefix + "run(...process.argv);",
])("rejects implementation or invalid launchers", (source) => {
  expect(check(source)).toBe(false);
});
