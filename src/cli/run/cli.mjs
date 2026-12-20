import dispatchInformationalCommand from "../dispatch-informational-command.mjs";
import reportCliError from "../report-cli-error.mjs";
import acquireValidationLock from "../acquire-validation-lock.mjs";
import resolveCoverageDirectory from "../resolve/coverage-directory.mjs";
import cancellationStorage from "../../validation/shared/process/run/cancellation.mjs";
import completeCliValidation from "../complete-cli-validation.mjs";
import runNpmPrerequisite from "./npm-prerequisite.mjs";
import { join } from "node:path";
import executeCliValidation from "./execute-cli-validation.mjs";
import createStageTimer from "../timing/create/stage-timer.mjs";
import createTimingLog from "../timing/create/timing-log.mjs";
import selectTimingOutput from "../select-timing-output.mjs";
export default async function runCli(
  args,
  write = console.log,
  root = process.cwd(),
  options = {},
) {
  try {
    const informationalResult = dispatchInformationalCommand(args, write);
    if (informationalResult !== null) return informationalResult;
    const startedAt = Date.now();
    const consoleTiming = selectTimingOutput(args, write);
    consoleTiming?.(`Started: ${new Date(startedAt).toISOString()}\n`);
    const queuedTiming = [];
    let logTiming;
    const timingOutput = (text) => {
      if (logTiming) logTiming(text);
      else queuedTiming.push(text);
      consoleTiming?.(text);
    };
    const timing = createStageTimer(true, () => Date.now(), timingOutput, startedAt);
    timing.stage("npm prerequisite");
    if (!(await (options.runNpmPrerequisite ?? runNpmPrerequisite)(write))) return 1;
    const directory = await (options.resolveCoverageDirectory ?? resolveCoverageDirectory)(
      root,
      options.env ?? process.env,
    );
    const lockPath = join(directory, "eliware-test.lock");
    const controller = new AbortController();
    const cancel = () => controller.abort();
    const cancellation = { signal: controller.signal, unconfirmed: false };
    timing.stage("validation lock");
    const releaseLock = await (options.acquireValidationLock ?? acquireValidationLock)(directory, {
      signal: controller.signal,
      onFailure: cancel,
    });
    if (!releaseLock) {
      write(
        `Cannot run eliware-test because the lock file exists: ${lockPath}. ` +
          "If no validation run is active, remove the stale lock file and retry.",
      );
      return 1;
    }
    let resultCode;
    let validationError;
    try {
      process.on("SIGINT", cancel);
      process.on("SIGTERM", cancel);
      logTiming = (options.createTimingLog ?? createTimingLog)(
        root,
        startedAt,
        undefined,
        directory,
      );
      for (const text of queuedTiming) logTiming(text);
      queuedTiming.length = 0;
      write(
        `Logging to ${directory === join(root, "coverage") ? "./coverage" : directory}/eliware-test.log...`,
      );
      timing.stage("validation");
      resultCode = await cancellationStorage.run(cancellation, () =>
        executeCliValidation({
          args,
          write,
          root,
          options: { ...options, coverageDirectory: directory },
          startedAt,
          timing,
          timingOutput,
        }),
      );
      if (controller.signal.aborted) resultCode = 130;
    } catch (error) {
      validationError = error;
    }
    process.off("SIGINT", cancel);
    process.off("SIGTERM", cancel);
    if (cancellation.unconfirmed)
      write(`Child termination is unconfirmed. Keep ${lockPath} until all processes stop.`);
    const releaseLockForRun = cancellation.unconfirmed ? releaseLock.retain : releaseLock;
    return completeCliValidation({
      resultCode,
      validationError,
      releaseLock: releaseLockForRun,
      reportError: (error) => reportCliError(error, write),
    });
  } catch (error) {
    return reportCliError(error, write);
  }
}
