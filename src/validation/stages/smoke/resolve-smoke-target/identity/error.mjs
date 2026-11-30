export default function createUntrustedTargetError() {
  return new Error(
    "Smoke target directory changed during validation. Refusing access to an untrusted target.",
  );
}
