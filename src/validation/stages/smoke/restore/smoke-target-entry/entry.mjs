import restoreCapturedSmokePath from "../captured-smoke-path.mjs";
import checkSmokeTargetSafety from "../check-smoke-target-safety.mjs";

export default async function restoreSmokeTargetEntry(state, entry, fs) {
  await checkSmokeTargetSafety(state, entry, fs);
  await restoreCapturedSmokePath(entry, fs);
}
