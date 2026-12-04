import validateLayoutLineLimits from "./line-limits.mjs";
import validateMirroredTests from "./mirrored-tests.mjs";
import validateTestFileLayout from "./test-file-layout.mjs";
import findTestPaths from "./find-test-paths.mjs";
import readTestFiles from "./read-test-files.mjs";

export default async function validateSharedTestLayout(
  files,
  readText,
  root,
  validateTestContents = () => [],
) {
  const testPaths = findTestPaths(files);
  const testFiles = await readTestFiles(testPaths, readText, root);
  return [
    ...validateTestFileLayout(files),
    ...validateMirroredTests(files),
    ...validateTestContents(testFiles),
    ...(await validateLayoutLineLimits(files, readText, root, testFiles)),
  ];
}
