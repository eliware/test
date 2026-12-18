import pendingKeyLength from "./assignment-credential-filter/pending.mjs";
import { credentialKeyPattern } from "../credential-key-pattern.mjs";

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
  let awaitingSeparator = "";
  let escaped = false;
  function consume(text, final = false) {
    let input = pending + text;
    pending = "";
    let output = "";
    while (input) {
      if (awaitingSeparator) {
        const rest = input.replace(/^[ \t]+/u, "");
        output += input.slice(0, input.length - rest.length);
        input = rest;
        if (!input) break;
        if (/^[=:]/u.test(input)) {
          output += input[0] + "[REDACTED]";
          input = input.slice(1);
          mode = awaitingSeparator;
        }
        awaitingSeparator = "";
        continue;
      }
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
        mode = valueMode(match[0]);
        continue;
      }
      if (!final && /[ \t]$/u.test(input)) {
        const key = findAssignment(input + "=");
        if (key) {
          awaitingSeparator = valueMode(key[0]);
          output += input;
          break;
        }
      }
      const retained = final ? 0 : pendingKeyLength(input);
      output += input.slice(0, input.length - retained);
      pending = input.slice(input.length - retained);
      break;
    }
    return output;
  }
  return { push: (text) => consume(text), finish: () => consume("", true) };
}

function valueMode(key) {
  return /(?:authorization|cookie|x-api-key|x-auth-token|x-access-token)/iu.test(key)
    ? "line"
    : "start";
}
