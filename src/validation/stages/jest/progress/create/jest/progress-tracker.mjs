import readJestProgressEvents from "../../event-reader.mjs";
export default function createJestProgressTracker(timeoutSeconds = 15) {
  let currentSuite = "Jest startup";
  return {
    readProgress(text) {
      const events = readJestProgressEvents(text).filter((event) => {
        if (event.event === "start" && isSuitePath(event.path)) {
          currentSuite = event.path;
          return true;
        }
        return isSuiteResult(event);
      });
      return events;
    },
    timeoutMessage() {
      return `Test suite ${currentSuite} timed out after ${timeoutSeconds} seconds without progress.`;
    },
  };
}
function isSuitePath(path) {
  return typeof path === "string" && path.length > 0 && !path.startsWith("/");
}
function isSuiteResult(event) {
  return (
    event.event === "result" &&
    isSuitePath(event.path) &&
    typeof event.duration === "string" &&
    typeof event.failed === "boolean" &&
    Array.isArray(event.failures) &&
    Array.isArray(event.unexpectedOutput)
  );
}
