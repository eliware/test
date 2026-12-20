import { readFile, readlink } from "node:fs/promises";
import { hostname } from "node:os";

export default async function identifyLockHost(platform = process.platform) {
  if (platform !== "linux") return null;
  try {
    const boot = (await readFile("/proc/sys/kernel/random/boot_id", "utf8")).trim();
    const namespace = await readlink("/proc/self/ns/pid");
    return boot && namespace ? `${hostname()}:${boot}:${namespace}` : null;
  } catch {
    return null;
  }
}
