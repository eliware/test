import readStableFileContent from "../../read/stable-file-content/read-stable-file-content.mjs";
import repositoryFileVersion from "../../read/stable-file-content.mjs";

export default async function readCachedFileContent(key, previous, read, stat) {
  const currentVersion = repositoryFileVersion(await stat(key, { bigint: true }));
  if (previous?.version === currentVersion) {
    const confirmedVersion = repositoryFileVersion(await stat(key, { bigint: true }));
    if (confirmedVersion === currentVersion) {
      return { content: previous.content, version: confirmedVersion };
    }
  }
  return readStableFileContent(key, read, stat);
}
