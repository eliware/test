export default function createUnconfirmedTerminationSettlement({
  isSettled,
  markSettled,
  timeout,
  output,
  resolve,
  onSettled = () => {},
}) {
  return () => {
    if (isSettled()) return;
    markSettled();
    timeout.stop();
    output.flush();
    const result = {
      code: null,
      signal: "SIGKILL",
      ...output.result(),
      timedOut: true,
      terminationRequested: true,
      terminationConfirmed: false,
    };
    onSettled(result);
    resolve(result);
  };
}
