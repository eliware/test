import { terminateChild } from "./child.mjs";
export default function terminateChildAfterSetupFailure(child, options) {
  try {
    const terminate = options.terminateChild ?? terminateChild;
    const terminated = terminate(child, options.killProcess ?? process.kill, "SIGTERM");
    if (terminated === false) child.kill?.("SIGTERM");
  } catch {
    try {
      child.kill?.("SIGTERM");
    } catch {}
  }
}
