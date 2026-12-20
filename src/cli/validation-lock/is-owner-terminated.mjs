export default function isOwnerTerminated(owner, hostIdentity, kill = process.kill) {
  if (
    !hostIdentity ||
    owner.hostIdentity !== hostIdentity ||
    !Number.isSafeInteger(owner.pid) ||
    owner.pid < 1
  )
    return false;
  try {
    kill(owner.pid, 0);
    return false;
  } catch (error) {
    return error.code === "ESRCH";
  }
}
