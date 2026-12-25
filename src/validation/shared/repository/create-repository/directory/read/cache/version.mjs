import hasDirectoryEntriesChanged from "../entries-changed.mjs";
import getRepositoryDirectoryVersion from "../../../../get-repository-directory-version.mjs";
import hasDirectoryVersionChanged from "../version/has-directory-version-changed.mjs";
import isReusableDirectoryVersion from "../version.mjs";

export default async function readDirectoryVersion(
  key,
  previous,
  forceRefresh,
  stat,
  readDirectory,
) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const currentVersion = getRepositoryDirectoryVersion(await stat(key, { bigint: true }));
    if (
      attempt === 0 &&
      !forceRefresh &&
      isReusableDirectoryVersion(previous?.version, currentVersion)
    ) {
      return {
        version: currentVersion,
        entries: previous.entries,
        changed: false,
      };
    }
    const entries = await readDirectory(key, { withFileTypes: true });
    const afterReadVersion = getRepositoryDirectoryVersion(await stat(key, { bigint: true }));
    if (hasDirectoryVersionChanged(currentVersion, afterReadVersion)) {
      if (attempt === 0) continue;
      throw new Error(`Directory changed while reading repository entries: ${key}.`);
    }
    return {
      version: afterReadVersion,
      entries,
      changed: Boolean(previous && hasDirectoryEntriesChanged(previous.entries, entries)),
    };
  }
}
