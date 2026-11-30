import { resolve } from "node:path";
import hasSmokeTargetBoundaryOverlap from "./target-boundary.mjs";

export default function resolveSmokeTargetPath(root, target) {
  if (typeof target !== "string" || !target.trim())
    return { error: "Supply one existing consumer with --target <path>." };
  const targetRoot = resolve(root, target);
  if (hasSmokeTargetBoundaryOverlap(resolve(root), targetRoot))
    return { error: "Smoke target must be a separate consumer repository." };
  return { targetRoot };
}
