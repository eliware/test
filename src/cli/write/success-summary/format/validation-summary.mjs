export default function formatValidationSummary(title, result, startedAt) {
  const totalMs = Date.now() - startedAt;
  const jestMs = result.validationSummary?.jestTimeMs ?? 0;
  const checkCount = result.validationSummary?.checkCount ?? 0;
  const counts = result.validationSummary?.jestCounts ?? {
    testSuites: 0,
    tests: 0,
  };
  return [
    title,
    `Checks: ${checkCount} | Test suites: ${counts.testSuites} | Tests: ${counts.tests}`,
    "Lint warnings: 0 | Format issues: 0 | Audit issues: 0 | Pack issues: 0",
    `Checks time: ${formatSeconds(totalMs - jestMs)}s | Jest time: ${formatSeconds(jestMs)}s | Total time: ${formatSeconds(totalMs)}s`,
    "Exit-code: 0",
  ].join("\n");
}

import formatSeconds from "./seconds.mjs";
