import { expect, jest, test } from "@jest/globals";
const exemptionsMatch = jest.fn();
jest.unstable_mockModule(
  "../../../../../../src/checks/general/E-0.1.0.1.0/validate/sql-repository-record/exemptions.mjs",
  () => ({ default: exemptionsMatch }),
);
const validateMetadata = (
  await import("../../../../../../src/checks/general/E-0.1.0.1.0/validate/sql-repository-record/metadata.mjs")
).default;
const packageJson = {
  name: "@eliware/example",
  description: "An example repository.",
  keywords: ["validation", "example"],
  eliware: { id: "E-7", apply: ["general", "application"] },
};
const record = {
  id: "E-7",
  repository: "eliware/example",
  description: "An example repository.",
  keywords: ["example", "validation"],
  profiles: ["application", "general"],
  exemptions: [],
};
test("matches relational keyword and profile sets regardless of row order", () => {
  exemptionsMatch.mockReturnValue(true);
  expect(validateMetadata(packageJson, record)).toEqual([]);
});
test("reports every package field that differs from the SQL record", () => {
  exemptionsMatch.mockReturnValue(false);
  const errors = validateMetadata(
    { ...packageJson, description: "Different.", eliware: { id: "E-8", apply: ["general"] } },
    { ...record, keywords: ["other"], profiles: ["private"] },
  );
  expect(errors).toEqual([
    "package.json.eliware.id must match the SQL repository record.",
    "package.json.description must match the SQL repository record.",
    "package.json.keywords must match the SQL repository record.",
    "package.json.eliware.apply must match the SQL repository record.",
    "package.json.eliware.exempt must match the SQL repository record exemptions.",
  ]);
});
test("rejects malformed SQL record identity metadata", () => {
  expect(validateMetadata(packageJson, { ...record, id: null })).toEqual([
    "The SQL repository record has invalid identity metadata.",
  ]);
});
