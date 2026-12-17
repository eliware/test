import validateProfileLists from "./profile-combination-policy/lists.mjs";
export default function validateProfileCombinationPolicy(policy, knownProfiles, expectedVersion) {
  const errors = [];
  if (!policy || typeof policy !== "object" || Array.isArray(policy))
    return ["specs/conventions/ordering/profile-combinations.yaml must contain an object."];
  if (policy.version !== expectedVersion)
    errors.push(
      "specs/conventions/ordering/profile-combinations.yaml must use the current convention version.",
    );
  if (Object.keys(policy).some((field) => !["version", "profiles"].includes(field)))
    errors.push(
      "specs/conventions/ordering/profile-combinations.yaml contains unsupported fields.",
    );
  if (!policy.profiles || typeof policy.profiles !== "object" || Array.isArray(policy.profiles))
    return [
      ...errors,
      "specs/conventions/ordering/profile-combinations.yaml must define profiles.",
    ];
  const declaredProfiles = Object.keys(policy.profiles);
  const missing = knownProfiles.filter((profile) => !declaredProfiles.includes(profile));
  const unknown = declaredProfiles.filter((profile) => !knownProfiles.includes(profile));
  if (missing.length) errors.push(`Profile policy omits profiles: ${missing.join(", ")}.`);
  if (unknown.length) errors.push(`Profile policy names unknown profiles: ${unknown.join(", ")}.`);
  for (const [profile, values] of Object.entries(policy.profiles)) {
    validateProfileLists(profile, values, declaredProfiles, errors);
  }
  return errors;
}
