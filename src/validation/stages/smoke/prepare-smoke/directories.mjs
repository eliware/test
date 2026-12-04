import { join } from "node:path";

export default async function prepareSmokeDirectories(
  tempRoot,
  stateOptions,
  prepareState,
  createDirectory,
) {
  const packDirectory = join(tempRoot, "pack");
  const snapshotDirectory = join(tempRoot, "snapshot");
  const state = await prepareState({ ...stateOptions, snapshotDirectory, createDirectory });
  await createDirectory(packDirectory);
  return { packDirectory, state };
}
