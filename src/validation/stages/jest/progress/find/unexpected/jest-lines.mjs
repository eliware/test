import findUnexpectedJestLineRecords from "./jest-lines/find-unexpected-jest-line-records.mjs";
export default function findUnexpectedJestLines(text) {
  return findUnexpectedJestLineRecords(text).map(({ line }) => line);
}
