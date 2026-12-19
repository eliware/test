import { expect, test } from "@jest/globals";
import validateEventVisibility from "../../../src/checks/shared/event-visibility.mjs";

const policy = { visibility: "private" };
const env = {
  GITHUB_ACTIONS: "true",
  GITHUB_REPOSITORY: "eliware/example",
  GITHUB_EVENT_PATH: "event",
};
test("checks push and base repository visibility", async () => {
  const repo = { full_name: "eliware/example", visibility: "private" };
  expect(await validateEventVisibility(policy, {})).toEqual([]);
  expect(
    await validateEventVisibility(policy, env, async () => JSON.stringify({ repository: repo })),
  ).toEqual([]);
  expect(
    await validateEventVisibility(policy, { ...env, GITHUB_EVENT_NAME: "pull_request" }, async () =>
      JSON.stringify({
        pull_request: { base: { repo }, head: { repo: { visibility: "public" } } },
      }),
    ),
  ).toEqual([]);
  expect(
    await validateEventVisibility(policy, env, async () =>
      JSON.stringify({ repository: { ...repo, visibility: "public" } }),
    ),
  ).toHaveLength(1);
  expect(await validateEventVisibility(policy, env, async () => "{}")).toHaveLength(1);
  expect(await validateEventVisibility(policy, env, async () => "invalid")).toHaveLength(1);
  expect(
    await validateEventVisibility(policy, env, async () =>
      JSON.stringify({ repository: { ...repo, visibility: "unknown" } }),
    ),
  ).toHaveLength(1);
});
