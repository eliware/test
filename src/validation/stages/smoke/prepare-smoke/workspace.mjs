import prepareSmokeDirectories from "./directories.mjs";
export default async function prepareSmokeWorkspace({
  root,
  inspectTempRoot,
  createTempRoot,
  removeEmptyTempRoot,
  createTempWorkspace,
  prepareState,
  createDirectory,
  stateOptions,
}) {
  const tempState = await createTempWorkspace(
    root,
    inspectTempRoot,
    createTempRoot,
    removeEmptyTempRoot,
  );
  if (tempState.error)
    return {
      error: tempState.error,
    };
  const { path: tempRoot, identity: tempIdentity } = tempState;
  let state;
  let packDirectory;
  try {
    ({ packDirectory, state } = await prepareSmokeDirectories(
      tempRoot,
      stateOptions,
      prepareState,
      createDirectory,
    ));
    return {
      tempRoot,
      tempIdentity,
      packDirectory,
      state,
    };
  } catch (error) {
    return {
      tempRoot,
      tempIdentity,
      packDirectory,
      state,
      error,
    };
  }
}
