import { expect, test } from "@jest/globals";
import extractGhcrSectionContent from "../../../../src/checks/ghcr-published/E-0.1.11.1.0/section-content.mjs";

test("extracts GHCR section content up to the next level two heading", () => {
  expect(
    extractGhcrSectionContent("## Intro\nA\n## GHCR publication\nImage: example\n## Other\nB"),
  ).toEqual(["## GHCR publication", "Image: example"]);
});

test("returns the section through end of file or null when absent", () => {
  expect(extractGhcrSectionContent("## GHCR publication\nImage: example")).toEqual([
    "## GHCR publication",
    "Image: example",
  ]);
  expect(extractGhcrSectionContent("## Other\nText")).toEqual([]);
});
