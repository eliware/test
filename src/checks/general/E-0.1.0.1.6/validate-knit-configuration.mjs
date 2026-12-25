import parseBoundedYamlDocuments from "../../../validation/shared/yaml/parse-bounded-yaml-documents.mjs";
import validateCommandList from "./validate-knit-configuration/command-lists.mjs";
import findCommandLists from "./validate-knit-configuration/find-command-lists.mjs";
import validateDeploymentTimeouts from "./validate-knit-configuration/timeouts.mjs";
import validateDeploymentTargets from "./validate-knit-configuration/deployment/targets.mjs";
export default async function validateKnitConfiguration(inventory, packageJson = {}) {
  if (!inventory?.files || !inventory.readText)
    return ["Knit configuration could not be inspected."];
  try {
    const files = await inventory.files("all");
    const yamlFiles = files.filter((path) => path.startsWith(".knit/") && /\.ya?ml$/iu.test(path));
    const errors = [];
    if (yamlFiles.length !== 1 || yamlFiles[0] !== ".knit/deploy.yaml")
      errors.push(".knit/deploy.yaml must be the only YAML file under .knit/.");
    if (!yamlFiles.includes(".knit/deploy.yaml")) return errors;
    const documents = parseBoundedYamlDocuments(
      await inventory.readText(".knit/deploy.yaml"),
      ".knit/deploy.yaml",
    );
    const parseError = documents.flatMap((document) => document.errors)[0];
    if (parseError)
      return [...errors, `.knit/deploy.yaml could not be parsed: ${parseError.message}`];
    if (documents.length !== 1)
      return [...errors, ".knit/deploy.yaml must contain exactly one document."];
    const document = documents[0].toJS();
    errors.push(...validateDeploymentTimeouts(document));
    errors.push(...validateDeploymentTargets(document));
    const commandLists = findCommandLists(document);
    if (document?.version !== 1 || !Array.isArray(document?.on?.push?.deployments))
      errors.push(".knit/deploy.yaml must define version 1 and push deployments.");
    commandLists.forEach((commands, index) =>
      errors.push(...validateCommandList(commands, index, packageJson)),
    );
    return errors;
  } catch (error) {
    return [`Knit configuration could not be inspected: ${error.message}`];
  }
}
