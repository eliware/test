import { expect, test } from "@jest/globals";
import readJestProgressEvents from "../../../../../src/validation/stages/jest/progress/event-reader.mjs";

test("reads JSON events from progress lines and ignores malformed or unframed text", () => {
  expect(
    readJestProgressEvents(
      'ignored\n[eliware-test-progress] not-json\n[eliware-test-progress] {"event":"start","path":"a.test.mjs"}\n[eliware-test-progress] {"event":"run-complete","tests":3}',
    ),
  ).toEqual([
    { event: "start", path: "a.test.mjs" },
    { event: "run-complete", tests: 3 },
  ]);
});

test("ignores JSON values that are not event objects", () => {
  expect(
    readJestProgressEvents('[eliware-test-progress] null\n[eliware-test-progress] "text"'),
  ).toEqual([]);
});
