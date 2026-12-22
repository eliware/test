export default function getRepositoryPathStyle(root, path) {
  if (/^(?:[A-Za-z]:[\\/]|\\\\)/u.test(root) || /^(?:[A-Za-z]:[\\/]|\\\\)/u.test(path)) return null;
  return "posix";
}
