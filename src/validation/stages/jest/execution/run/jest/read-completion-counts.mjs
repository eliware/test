import readJestProgressEvents from "../../../progress/event-reader.mjs";
export default function readJestCompletionCounts(text) {
  const event = readJestProgressEvents(text).find(({ event: type }) => type === "run-complete");
  return event ? { testSuites: event.testSuites, tests: event.tests } : null;
}
