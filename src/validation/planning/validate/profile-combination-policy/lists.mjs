const profileName = /^[a-z0-9-]+$/u;
export default function validateProfileLists(profile, values, declaredProfiles, errors) {
  if (
    !profileName.test(profile) ||
    !values ||
    typeof values !== "object" ||
    Array.isArray(values)
  ) {
    errors.push(`Profile policy has an invalid entry for ${profile}.`);
    return;
  }
  for (const field of ["requires", "requiresAny", "prohibits"]) {
    const names = values[field];
    if (
      !Array.isArray(names) ||
      names.some((name) => typeof name !== "string" || !profileName.test(name)) ||
      new Set(names).size !== names.length
    ) {
      errors.push(`Profile policy ${profile}.${field} must be a valid profile list.`);
      continue;
    }
    const unknown = names.filter((name) => !declaredProfiles.includes(name));
    if (unknown.length)
      errors.push(
        `Profile policy ${profile}.${field} names unknown profiles: ${unknown.join(", ")}.`,
      );
    if (names.includes(profile))
      errors.push(`Profile policy ${profile}.${field} cannot name itself.`);
  }
  if (
    Object.keys(values).some((field) => !["requires", "requiresAny", "prohibits"].includes(field))
  )
    errors.push(`Profile policy ${profile} contains unsupported fields.`);
  if (["requires", "requiresAny", "prohibits"].some((field) => !Object.hasOwn(values, field)))
    errors.push(`Profile policy ${profile} must define requires, requiresAny, and prohibits.`);
  if (Array.isArray(values.requires) && Array.isArray(values.prohibits)) {
    const overlap = values.requires.filter((name) => values.prohibits.includes(name));
    if (overlap.length)
      errors.push(`Profile policy ${profile} both requires and prohibits ${overlap.join(", ")}.`);
  }
}
