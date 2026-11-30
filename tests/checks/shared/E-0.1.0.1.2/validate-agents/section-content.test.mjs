import { expect, test } from "@jest/globals";
import validateAgentsSectionContent from "../../../../../src/checks/shared/E-0.1.0.1.2/validate-agents/section-content.mjs";

test("reports sections without body text and accepts prose content", () => {
  expect(
    validateAgentsSectionContent(
      ["## Layout", "### Nested", "## Security", "Protect data."],
      [
        { index: 0, heading: "Layout" },
        { index: 2, heading: "Security" },
      ],
    ),
  ).toEqual(["AGENTS.md section Layout must contain content."]);
  expect(
    validateAgentsSectionContent(
      ["## Layout", "Describe the layout."],
      [{ index: 0, heading: "Layout" }],
    ),
  ).toEqual([]);
});
