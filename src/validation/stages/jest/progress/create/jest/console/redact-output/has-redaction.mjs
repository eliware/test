export default function hasJestOutputRedaction(output, captured, safeStreams, safeCaptured) {
  return (
    captured !== safeCaptured ||
    Object.entries(output).some(([stream, chunks]) => chunks.join("") !== safeStreams[stream])
  );
}
