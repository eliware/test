import { expect, test } from "@jest/globals";
import createJestOutputRedaction from "../../../../../../../../../src/validation/stages/jest/progress/create/jest/console/output-log/redaction.mjs";

test("creates stream redactors for configured secrets", () => {
  const redaction = createJestOutputRedaction(100, ["private-token"]);
  redaction.streams.stdout.push("private-token");
  redaction.streams.stderr.push("safe");
  expect(redaction.streams.stdout.finish()).toContain("[REDACTED]");
  expect(redaction.streams.stderr.finish()).toBe("safe");
});

test("assesses final output for secrets", () => {
  const redaction = createJestOutputRedaction(100);
  expect(
    redaction.assess({ stdout: ["private-token"], stderr: [] }, "private-token", ["private-token"]),
  ).toMatchObject({
    redacted: true,
    redactionKinds: ["environment secret"],
  });
});

test("leaves stream redaction disabled when secrets are not configured", () => {
  expect(createJestOutputRedaction(100).streams).toBeNull();
});
