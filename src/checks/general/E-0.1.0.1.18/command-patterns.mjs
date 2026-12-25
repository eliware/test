import { testToolRunners } from "./command-patterns/recognize/package-script.mjs";
import matchTestCommandChain from "./command-patterns/match-chain.mjs";
export default function isTestToolCommand(value, harness = false) {
  const names = harness ? testToolRunners.slice(1) : testToolRunners;
  return matchTestCommandChain(value, names);
}
