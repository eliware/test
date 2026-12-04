import { readFile } from "node:fs/promises";
export default async function attachJestConsoleOutput(
  prepared,
  result,
  readConsoleReport = readFile,
) {
  try {
    const consoleOutput = JSON.parse(await readConsoleReport(prepared.consoleReportFile, "utf8"));
    if (
      !Array.isArray(consoleOutput) ||
      consoleOutput.some(
        (entry) =>
          !entry ||
          typeof entry !== "object" ||
          typeof entry.testFilePath !== "string" ||
          typeof entry.type !== "string" ||
          typeof entry.message !== "string",
      )
    )
      throw new TypeError("Jest console output report must contain an array of console records.");
    return {
      ...result,
      consoleOutput,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const consoleReportError = `Could not read Jest's console output report: ${message}`;
    return {
      ...result,
      code: 1,
      stderr: [result.stderr, consoleReportError].filter(Boolean).join("\n"),
      consoleReportError,
    };
  }
}
