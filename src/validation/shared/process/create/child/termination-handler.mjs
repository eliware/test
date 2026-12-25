import { terminateChild } from "../../terminate/child.mjs";
import scheduleChildTermination from "../../schedule-child-termination.mjs";
import createUnconfirmedTerminationSettlement from "./termination/settle-unconfirmed.mjs";
export default function createChildTerminationHandler({
  child,
  options,
  timeout,
  output,
  resolve,
  isSettled,
  markSettled,
  onChildClosed = () => {},
}) {
  let timedOut = false;
  let terminationConfirmed = false;
  let unconfirmedResult;
  let cancelTermination;
  const settleUnconfirmed = createUnconfirmedTerminationSettlement({
    isSettled,
    markSettled,
    timeout,
    output,
    resolve,
    onSettled: (result) => {
      unconfirmedResult = result;
    },
  });
  return {
    onTimeout(notify = true) {
      if (isSettled()) return;
      timeout.stop();
      timedOut = true;
      if (notify) {
        try {
          options.onTimeout?.();
        } catch {}
      }
      cancelTermination = scheduleChildTermination(
        child,
        {
          terminateChild: options.terminateChild ?? terminateChild,
          killProcess: options.killProcess ?? process.kill,
          terminationGraceMs: options.terminationGraceMs ?? 1000,
          forceKillConfirmationMs: options.forceKillConfirmationMs ?? 1000,
        },
        settleUnconfirmed,
        (confirmed) => {
          terminationConfirmed = confirmed;
        },
      );
    },
    cancel() {
      cancelTermination?.();
    },
    wasTimedOut() {
      return timedOut;
    },
    terminationConfirmed() {
      return terminationConfirmed;
    },
    confirmClose() {
      terminationConfirmed = true;
      if (unconfirmedResult) unconfirmedResult.terminationConfirmed = true;
      onChildClosed();
    },
  };
}
