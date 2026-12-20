import { mkdir, rmdir } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

export default async function withValidationLockGuard(directory, action, timeoutMs = 5000) {
  const guard = `${directory}/eliware-test.lock.guard`;
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    try {
      await mkdir(guard);
      break;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      if (Date.now() >= deadline)
        throw new Error(
          `Lock guard is unavailable: ${guard}. Check all runs before manual recovery.`,
        );
      await delay(25);
    }
  }
  try {
    return await action();
  } finally {
    await rmdir(guard);
  }
}
