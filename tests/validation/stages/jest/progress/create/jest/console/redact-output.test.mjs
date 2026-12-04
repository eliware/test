import { expect, test } from "@jest/globals";
import redactJestOutput from "../../../../../../../../src/validation/stages/jest/progress/create/jest/console/redact-output.mjs";
test("returns plain captured output when no redaction is needed", () => {
  expect(
    redactJestOutput(
      {
        stdout: ["plain"],
        stderr: [],
      },
      "plain",
      [],
    ),
  ).toMatchObject({
    captured: "plain",
    safeCaptured: "plain",
    redacted: false,
  });
});
test("redacts secrets in captured output", () => {
  expect(
    redactJestOutput(
      {
        stdout: ["secret"],
        stderr: [],
      },
      "secret",
      ["secret"],
    ),
  ).toMatchObject({
    captured: "secret",
    safeCaptured: "[REDACTED]",
    redacted: true,
  });
});
