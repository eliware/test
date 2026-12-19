import { readFile } from "node:fs/promises";

export default async function validateEventVisibility(policy, env = process.env, read = readFile) {
  if (env.GITHUB_ACTIONS !== "true") return [];
  try {
    const event = JSON.parse(await read(env.GITHUB_EVENT_PATH, "utf8"));
    const repository =
      env.GITHUB_EVENT_NAME === "pull_request" || env.GITHUB_EVENT_NAME === "pull_request_target"
        ? event.pull_request?.base?.repo
        : event.repository;
    if (
      !env.GITHUB_REPOSITORY ||
      repository?.full_name?.toLowerCase() !== env.GITHUB_REPOSITORY.toLowerCase()
    )
      return ["GitHub event repository does not match GITHUB_REPOSITORY."];
    if (repository.visibility !== policy.visibility)
      return [
        "GitHub event visibility must be " +
          policy.visibility +
          "; received " +
          (["public", "private", "internal"].includes(repository.visibility)
            ? repository.visibility
            : "unsupported") +
          ".",
      ];
    return [];
  } catch {
    return ["GitHub event metadata could not be verified."];
  }
}
