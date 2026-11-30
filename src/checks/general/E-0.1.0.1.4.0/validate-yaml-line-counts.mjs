export default async function validateYamlLineCounts(inventory) {
  if (!inventory?.files || !inventory.readText) return ["YAML line counts could not be inspected."];
  try {
    const files = await inventory.files("all");
    const yamlFiles = files.filter((path) => /\.ya?ml$/iu.test(path));
    const errors = [];
    for (const path of yamlFiles) {
      const source = await inventory.readText(path);
      const lines = source.split(/\r\n|\n|\r/u);
      if (lines.at(-1) === "" && /(?:\r\n|\n|\r)$/u.test(source)) lines.pop();
      if (lines.length > 1000) errors.push(`${path} has ${lines.length} lines. limit is 1000.`);
    }
    return errors;
  } catch (error) {
    return [`YAML line counts could not be inspected: ${error.message}`];
  }
}
