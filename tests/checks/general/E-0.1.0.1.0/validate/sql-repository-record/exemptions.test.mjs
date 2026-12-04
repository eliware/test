import { expect, test } from "@jest/globals";
import exemptionsMatch from "../../../../../../src/checks/general/E-0.1.0.1.0/validate/sql-repository-record/exemptions.mjs";
const record = {
  ruleId: "E-0.1.0.1.4.0",
  reason: "Keep an approved file format.",
  approver: "Eli",
  approvalTimestamp: "2026-11-30T18:05:34Z",
  expiry: null,
  paths: ["README.md", "docs/**"],
};
test("matches relational exemption sets without relying on row order", () => {
  const packageJson = {
    eliware: {
      exempt: [
        {
          ...record,
          approvalTimestamp: "2026-11-30T13:05:34-05:00",
          paths: [...record.paths].reverse(),
        },
      ],
    },
  };
  expect(
    exemptionsMatch(packageJson, {
      exemptions: [{ ...record, paths: [...record.paths].reverse() }],
    }),
  ).toBe(true);
});
test("treats omitted relational paths as an empty path set", () => {
  expect(
    exemptionsMatch(
      { eliware: { exempt: [{ ...record, paths: [] }] } },
      { exemptions: [{ ...record, paths: undefined }] },
    ),
  ).toBe(true);
});
test("detects changed exemption fields", () => {
  expect(
    exemptionsMatch(
      { eliware: { exempt: [{ ...record, reason: "Changed." }] } },
      { exemptions: [record] },
    ),
  ).toBe(false);
  expect(exemptionsMatch({ eliware: { exempt: [] } }, { exemptions: [record] })).toBe(false);
});
test("matches multiple exemptions regardless of their SQL row order", () => {
  const second = { ...record, ruleId: "E-0.1.0.1.3", paths: ["src/**"] };
  expect(
    exemptionsMatch({ eliware: { exempt: [record, second] } }, { exemptions: [second, record] }),
  ).toBe(true);
});
test("handles missing lists and rejects malformed exemption collections", () => {
  expect(exemptionsMatch({}, {})).toBe(true);
  expect(exemptionsMatch({ eliware: { exempt: "invalid" } }, { exemptions: [] })).toBe(false);
  expect(exemptionsMatch({ eliware: { exempt: [] } }, { exemptions: "invalid" })).toBe(false);
});
test("detects records with different keys", () => {
  const withExtraField = { ...record, additional: true };
  expect(exemptionsMatch({ eliware: { exempt: [record] } }, { exemptions: [withExtraField] })).toBe(
    false,
  );
});
test("normalizes audit advisory IDs and rejects changed approvals", () => {
  const audit = {
    ...record,
    ruleId: "stage:audit",
    advisories: ["GHSA-abcd-efgh-ijkl", "GHSA-qrst-uvwx-yz12"],
  };
  expect(
    exemptionsMatch(
      { eliware: { exempt: [{ ...audit, advisories: [...audit.advisories].reverse() }] } },
      { exemptions: [audit] },
    ),
  ).toBe(true);
  expect(
    exemptionsMatch(
      { eliware: { exempt: [{ ...record, approvalTimestamp: "bad" }] } },
      { exemptions: [record] },
    ),
  ).toBe(false);
});
