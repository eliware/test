import { expect, test } from "@jest/globals";
import validateStartCommand from "../../../../../src/checks/application/E-0.1.4.1.1/validate/start-command.mjs";

test("delegates start command validation with collected entrypoint targets", () => {
  expect(validateStartCommand({ scripts: { start: "node bin/app.mjs" } }, ["bin/app.mjs"])).toBe(
    null,
  );
  expect(validateStartCommand({ scripts: { start: "node app.mjs" } }, ["bin/app.mjs"])).toContain(
    "standalone token",
  );
});
