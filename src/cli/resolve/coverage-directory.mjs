import { lstat, mkdir } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve } from "node:path";

async function ensureDirectory(path) {
  const parent = dirname(path);
  if (parent !== path) await ensureDirectory(parent);
  try {
    const info = await lstat(path);
    if (info.isSymbolicLink() || !info.isDirectory())
      throw new Error(`Coverage path must contain only real directories: ${path}`);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    try {
      await mkdir(path);
    } catch (createError) {
      if (createError.code !== "EEXIST") throw createError;
    }
    const info = await lstat(path);
    if (info.isSymbolicLink() || !info.isDirectory())
      throw new Error(`Coverage path must contain only real directories: ${path}`);
  }
}

export default async function resolveCoverageDirectory(root, env = process.env) {
  const configured = env.ELIWARE_TEST_COVERAGE_ROOT;
  let directory = join(root, "coverage");
  if (configured !== undefined) {
    if (!configured || !isAbsolute(configured) || configured.split(/[\\/]/u).includes(".."))
      throw new Error("ELIWARE_TEST_COVERAGE_ROOT must be an absolute path without traversal.");
    const identity = env.GITHUB_REPOSITORY;
    if (!identity || !/^[a-z\d](?:[a-z\d-]*[a-z\d])?\/[a-z\d_.-]+$/iu.test(identity))
      throw new Error("GITHUB_REPOSITORY must contain a valid owner and repository.");
    const [owner, repository] = identity.split("/");
    if (repository === "." || repository === ".." || repository.toLowerCase().endsWith(".git"))
      throw new Error("GITHUB_REPOSITORY must contain a valid owner and repository.");
    directory = join(configured, owner, repository);
  }
  directory = resolve(directory);
  await ensureDirectory(directory);
  return directory;
}
