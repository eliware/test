import { credentialKeyPattern } from "../credential-key-pattern.mjs";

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
const assignmentPattern =
  /(?<![A-Za-z0-9_/@.-])(["']?(?:@[A-Za-z0-9_-]+\/)?[A-Za-z0-9_-]+["']?[ \t]*[=:][ \t]*)/gu;
const credentialSuffix = new RegExp(
  `(?:^["']?|[_-])(?:${credentialKeyPattern}|authorization|x-api-key|x-auth-token|x-access-token)["']?[ \t]*[=:][ \t]*$`,
  "iu",
);

function findAssignment(input) {
  assignmentPattern.lastIndex = 0;
  for (const match of input.matchAll(assignmentPattern))
    if (!match[0].includes("/") && credentialSuffix.test(match[0])) return match;
  return null;
}

export default function createAssignmentCredentialFilter() {
  let pending = "";
  let mode = "";
  let escaped = false;
  function consume(text, final = false) {
    let input = pending + text;
    pending = "";
    let output = "";
    while (input) {
      if (mode) {
        if (mode === "start") {
          if (/^[ \t]/u.test(input)) {
            input = input.slice(1);
            continue;
          }
          if (input[0] === '"' || input[0] === "'") {
            mode = input[0];
            input = input.slice(1);
          } else mode = "value";
          continue;
        }
        if (mode === "line") {
          const end = input.indexOf("\n");
          if (end < 0) break;
          input = input.slice(end);
          mode = "";
          continue;
        }
        if (mode === "value") {
          const end = input.search(/[\s,;}]/u);
          if (end < 0) break;
          input = input.slice(end);
          mode = "";
          continue;
        }
        const character = input[0];
        input = input.slice(1);
        if (escaped) escaped = false;
        else if (character === "\\") escaped = true;
        else if (character === mode) mode = "";
        continue;
      }
      const match = findAssignment(input);
      if (match) {
        output += input.slice(0, match.index) + match[0] + "[REDACTED]";
        input = input.slice(match.index + match[0].length);
        mode = /(?:authorization|cookie|x-api-key|x-auth-token|x-access-token)/iu.test(match[0])
          ? "line"
          : "start";
        continue;
      }
      let retained = 0;
      if (!final) {
        const scopedTail = /["']?@[A-Za-z0-9_-]*(?:\/[A-Za-z0-9_-]*)?["']?[ \t]*$/u.exec(input);
        if (scopedTail) {
          output += input.slice(0, scopedTail.index);
          pending = scopedTail[0];
          break;
        }
        const tail = /(?<![A-Za-z0-9_-])(["']?[A-Za-z0-9_-]+["']?[ \t]*)$/u.exec(input);
        if (tail) {
          const candidate = tail[0].replace(/^["']|["' \t]+$/gu, "").toLowerCase();
          if (
            candidate.length <= 64 &&
            names.some(
              (name) =>
                name.startsWith(candidate) ||
                candidate.split(/[_-]/u).some((part) => name.startsWith(part)),
            )
          )
            retained = tail[0].length;
        }
      }
      output += input.slice(0, input.length - retained);
      pending = input.slice(input.length - retained);
      break;
    }
    return output;
  }
  return { push: (text) => consume(text), finish: () => consume("", true) };
}
