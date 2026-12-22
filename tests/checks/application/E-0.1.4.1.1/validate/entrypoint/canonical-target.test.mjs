import { expect, test } from "@jest/globals";
import inspectEntrypointTarget from "../../../../../../src/checks/application/E-0.1.4.1.1/validate/entrypoint/canonical-target.mjs";
test("rejects backslash separators in a bin target", () => {
  expect(inspectEntrypointTarget("./bin\\nested/tool.mjs")).toEqual({ error: "relative" });
});
test.each(["bin/../escape.mjs", "bin//tool.mjs", "src/tool.mjs"])(
  "rejects noncanonical target %s",
  (target) => {
    expect(inspectEntrypointTarget(target)).toEqual({
      error: "canonical",
    });
  },
);
