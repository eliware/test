const names = [
  "password",
  "passwd",
  "pwd",
  "passphrase",
  "token",
  "secret",
  "credential",
  "cookie",
  "set-cookie",
  "proxy-authorization",
  "authorization",
  "api-key",
  "api_key",
  "apikey",
  "access-key",
  "access_key",
  "accesskey",
  "private-key",
  "private_key",
  "privatekey",
  "client-secret",
  "client_secret",
  "clientsecret",
  "client-id",
  "client_id",
  "clientid",
  "refresh-token",
  "refresh_token",
  "refreshtoken",
  "session-id",
  "session_id",
  "sessionid",
  "webhook",
  "signature",
  "tlskey",
  "tlscert",
  "x-api-key",
  "x-auth-token",
  "x-access-token",
];
export default function pendingKeyLength(input) {
  let retained = 0;
  const scopedTail = /["']?@[A-Za-z0-9_-]*(?:\/[A-Za-z0-9_-]*)?["']?[ \t]*$/u.exec(input);
  if (scopedTail && scopedTail[0].length <= 256) return scopedTail[0].length;
  const tail = /(?<![A-Za-z0-9_-])(["']?[A-Za-z0-9_-]+["']?[ \t]*)$/u.exec(input);
  if (tail) {
    const candidate = tail[0].replace(/^["']|["' \t]+$/gu, "").toLowerCase();
    if (
      tail[0].length <= 256 &&
      candidate.length <= 64 &&
      names.some(
        (name) =>
          name.startsWith(candidate) ||
          candidate.split(/[_-]/u).some((part) => name.startsWith(part)),
      )
    )
      retained = tail[0].length;
  }
  return retained;
}
