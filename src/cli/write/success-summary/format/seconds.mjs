export default function formatSeconds(milliseconds) {
  return Math.max(0, milliseconds / 1000).toFixed(3);
}
