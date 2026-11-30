export default function readJestCompletionCounts(text) {
  for (const line of text.split(/\r?\n/u)) {
    const match = line.match(/^\[eliware-test-progress\] (.+)$/u);
    if (!match) continue;
    try {
      const event = JSON.parse(match[1]);
      if (event.event === "run-complete")
        return {
          testSuites: event.testSuites,
          tests: event.tests,
        };
    } catch {
      continue;
    }
  }
  return null;
}
