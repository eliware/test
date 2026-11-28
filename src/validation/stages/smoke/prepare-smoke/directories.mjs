import { join } from "node:path";

export default async function prepareSmokeDirectories(
  tempRoot,
  stateOptions,
  prepareState,
  createDirectory,
) {
  const packDirectory = join(tempRoot, "pack");
  const backupDirectory = join(tempRoot, "backup");
  const state = await prepareState({ ...stateOptions, backupDirectory, createDirectory });
  await createDirectory(packDirectory);
  return { packDirectory, state };
}
