export default function assertFiniteTreeNumber(value, action) {
  if (!Number.isFinite(value))
    throw new TypeError(`Balanced numeric tree ${action} values must be finite numbers.`);
}
