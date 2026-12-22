export default function createChildTerminator() {
  return function terminateChild(child, killProcess = process.kill, signal = "SIGTERM") {
    if (!child || typeof child.kill !== "function") return false;
    if (Number.isInteger(child.pid) && child.pid > 0) {
      try {
        killProcess(-child.pid, signal);
        return true;
      } catch {}
    }
    try {
      child.kill(signal);
    } catch {}
    return false;
  };
}
export const terminateChild = createChildTerminator();
