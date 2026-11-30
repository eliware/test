import shouldSkipDocumentationPath from "../../path-policy/should-skip-documentation-path.mjs";

export default function assertDocumentationTraversalDirectoryExists(
  records,
  base,
  directory,
  includeGenerated,
) {
  const directoryExists =
    base === "" ||
    records.some(
      ({ path, type }) =>
        type === "directory" &&
        path === base &&
        !shouldSkipDocumentationPath(path, includeGenerated),
    );
  if (!directoryExists)
    throw Object.assign(new Error(`ENOENT: no such directory, scandir '${directory}'`), {
      code: "ENOENT",
    });
}
