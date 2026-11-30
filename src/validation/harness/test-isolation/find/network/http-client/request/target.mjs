import isInjectedHttpClient from "../targets/is-injected-http-client.mjs";
import targetsLocalhost from "../targets.mjs";

export default function isUnmockedRemoteRequest(callee, args, moduleName) {
  return (moduleName || isInjectedHttpClient(callee.object)) && !targetsLocalhost(args[0]);
}
