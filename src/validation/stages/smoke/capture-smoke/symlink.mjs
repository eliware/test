export default async function captureSmokeSymlink(path, fs) {
  let linkType = "file";
  try {
    if ((await fs.stat(path)).isDirectory()) linkType = "junction";
  } catch {}
  return {
    path,
    type: "symlink",
    target: await fs.readlink(path),
    linkType,
  };
}
