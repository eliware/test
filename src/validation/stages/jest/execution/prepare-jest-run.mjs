import { join } from "node:path";
import prepareConsumerCoverageDirectory from "../configuration/prepare-consumer-coverage-directory.mjs";
import createJestProcessOptions from "../../../shared/process/create/jest-process-options.mjs";
import buildJestArguments from "../configuration/build-jest-arguments.mjs";
import resolveFocusedCoverage from "../configuration/resolve/focused-coverage.mjs";
import validateFocusedTestPath from "../configuration/validate-focused-test-path.mjs";
import resolveJestReporters from "../configuration/resolve/jest/reporters.mjs";
export default async function prepareJestRun(root, args = [], resolveCli, options) {
  const focusedPath = await validateFocusedTestPath(root, args);
  const focusedCoverage = await resolveFocusedCoverage(root, focusedPath);
  const jestArguments = buildJestArguments(args);
  const jestCli = resolveCli(root, options);
  const reporters = await resolveJestReporters(root);
  const coverageDirectory = await prepareConsumerCoverageDirectory(
    root,
    options?.coverageFs,
    options?.coverageDirectory,
  );
  const jestLogFile = join(coverageDirectory, "jest.log");
  const consoleReportFile = join(coverageDirectory, "jest-console-events.json");
  const processOptions = createJestProcessOptions(root, args, {
    ...options,
    consoleReportFile,
  });
  return {
    coverageDirectory,
    jestLogFile,
    consoleReportFile,
    command: process.execPath,
    args: [
      jestCli,
      jestArguments[0],
      "--no-color",
      "--coverageReporters=json",
      "--coverageReporters=json-summary",
      "--coverageReporters=text",
      "--coverageDirectory",
      coverageDirectory,
      "--cacheDirectory",
      join(coverageDirectory, "cache"),
      ...reporters.flatMap((reporter) => ["--reporters", reporter]),
      ...focusedCoverage,
      ...jestArguments.slice(1),
    ],
    options: processOptions,
  };
}
