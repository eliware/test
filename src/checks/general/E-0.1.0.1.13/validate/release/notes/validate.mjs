import validateReleaseNotesContent from "./content.mjs";
import releaseEntryHeadings from "./headings.mjs";
import validateReleaseNotesLink from "./link.mjs";
import validateReleaseTagVersions from "../validate-release-tags.mjs";

export default async function validateReleaseNotesDocuments({
  root,
  content,
  readme,
  packageVersion,
  runGit,
}) {
  return [
    ...validateReleaseNotesContent(content, packageVersion),
    ...(await validateReleaseTagVersions(
      root,
      releaseEntryHeadings(content),
      packageVersion,
      runGit,
    )),
    ...validateReleaseNotesLink(readme),
  ];
}
