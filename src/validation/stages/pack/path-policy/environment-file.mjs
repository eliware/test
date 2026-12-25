export default function isPackEnvironmentFile(segment) {
  return /^\.env(?:$|\.)/u.test(segment) || segment === ".envrc";
}
