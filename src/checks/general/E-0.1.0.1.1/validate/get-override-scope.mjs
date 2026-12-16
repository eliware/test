export default function getOverrideScope(overrides, names) {
  let rule = overrides;
  for (const name of names) rule = rule?.[name];
  return rule;
}
