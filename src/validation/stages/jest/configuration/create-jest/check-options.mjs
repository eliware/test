export default function createJestCheckOptions(context, onTimeout) {
  return {
    onTimeout,
    coverageDirectory: context.coverageDirectory,
    env: context.env ?? process.env,
    writeOutput:
      context.writeOutput && context.timing?.writeNestedOutput
        ? context.timing.writeNestedOutput
        : context.writeOutput,
    beginNestedOutput: () => context.timing?.beginNestedOutput?.(),
    elapsed: () => context.timing?.elapsed?.() ?? "0.000",
  };
}
