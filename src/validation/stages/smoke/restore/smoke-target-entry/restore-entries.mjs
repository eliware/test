import restoreSmokeTargetEntry from "./entry.mjs";

export default async function restoreSmokeTargetEntries(state, fs) {
  const failures = [];
  for (const entry of [...state.entries].reverse()) {
    try {
      await restoreSmokeTargetEntry(state, entry, fs);
    } catch (error) {
      failures.push(`${entry.path}: ${error.message}`);
    }
  }
  if (failures.length)
    throw new Error(
      `Could not fully restore smoke target: ${failures.join("; ")}. Snapshots remain at ${state.storage}.`,
    );
}
