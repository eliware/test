import { expect, test } from "@jest/globals";
import getPackProcessDiagnostic from "../../../../../src/validation/stages/pack/pack/process-diagnostic.mjs";

test("formats process output for a failed pack command", () => {
  expect(getPackProcessDiagnostic({ code: 1, stdout: "pack findings", stderr: "details" })).toBe(
    "npm pack failed: pack findings\ndetails",
  );
});

test("reports when a failed pack command has no diagnostics", () => {
  expect(getPackProcessDiagnostic({ code: 1, stdout: "", stderr: "" })).toBe(
    "npm pack failed without diagnostics.",
  );
});

test("returns no process diagnostic after a successful pack", () => {
  expect(getPackProcessDiagnostic({ code: 0 })).toBeNull();
});
