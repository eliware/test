export default async function prepareSmokeState({
  targetRoot,
  packageJson,
  binNames,
  assertTargetIdentity,
  assertPackageParents,
  captureState,
  snapshotDirectory,
  createDirectory,
  write,
}) {
  await assertTargetIdentity();
  await assertPackageParents(targetRoot, packageJson.name);
  await createDirectory(snapshotDirectory);
  const state = await captureState(
    targetRoot,
    packageJson.name,
    binNames,
    undefined,
    snapshotDirectory,
  );
  write(`Target recovery snapshot: ${state.storage}`);
  return state;
}
