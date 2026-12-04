import { expect, test } from "@jest/globals";
import { conventionVersion } from "../../../../../../test-fixtures/helpers/project-version.mjs";
import { expectedDirectiveSchema } from "../../../../../../src/checks/general/E-0.1.0.1.4/validate/directive-schema.mjs";
import validateBundledSpecificationsContent from "../../../../../../src/checks/general/E-0.1.0.1.4/validate/bundled/validate.mjs";

const validConvention = {
  version: conventionVersion,
  description: "Test convention.",
  directives: [
    {
      id: "E-0.0",
      dos: ["Keep tests focused."],
      donts: ["Do not mix test duties."],
    },
  ],
};

test("validates the schema and convention document as one content set", () => {
  expect(
    validateBundledSpecificationsContent(
      [expectedDirectiveSchema],
      [
        {
          path: "specs/conventions/general-deterministic.yaml document 1",
          value: validConvention,
        },
      ],
      "E-0",
    ),
  ).toEqual([]);
});

test("reports schema and convention document validation errors", () => {
  const errors = validateBundledSpecificationsContent(
    [{}],
    [
      {
        path: "specs/conventions/general-deterministic.yaml document 1",
        value: null,
      },
    ],
    "E-0",
  );
  expect(errors).toContain(
    "specs/directives-schema.yaml must define the document and directive schema.",
  );
  expect(errors.join(" ")).toContain("must contain a document object");
});
