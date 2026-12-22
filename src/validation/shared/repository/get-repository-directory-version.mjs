export default function getRepositoryDirectoryVersion(metadata) {
  const nanosecondTimestamps =
    typeof metadata.mtimeNs === "bigint" &&
    typeof metadata.ctimeNs === "bigint" &&
    typeof metadata.birthtimeNs === "bigint";
  return {
    cacheable: nanosecondTimestamps,
    key: [
      metadata.dev,
      metadata.ino,
      metadata.size,
      metadata.mtimeNs,
      metadata.ctimeNs,
      metadata.birthtimeNs,
    ]
      .map(String)
      .join(":"),
  };
}
