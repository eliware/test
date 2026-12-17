import redactUrlCredentials from "../redact/http-credentials/url.mjs";

const schemes = [
  "http",
  "https",
  "mysql",
  "mariadb",
  "postgres",
  "postgresql",
  "mssql",
  "sqlserver",
].map((scheme) => scheme + "://");
const schemePattern = /(?:https?|mysql|mariadb|postgres(?:ql)?|mssql|sqlserver):\/\//iu;
const authorityEnd = /\s/u;
const maxAuthorityLength = 8192;

export default function createUrlCredentialFilter() {
  let pending = "";
  let suppressAuthority = false;
  function consume(text, final = false) {
    let input = pending + text;
    pending = "";
    let output = "";
    while (input) {
      if (suppressAuthority) {
        const end = input.search(authorityEnd);
        if (end < 0) return output;
        input = input.slice(end);
        suppressAuthority = false;
      }
      const match = schemePattern.exec(input);
      if (!match) {
        let retained = 0;
        if (!final) {
          const lower = input.toLowerCase();
          for (const scheme of schemes) {
            for (let length = 1; length < scheme.length; length += 1)
              if (length > retained && lower.endsWith(scheme.slice(0, length))) retained = length;
          }
        }
        output += input.slice(0, input.length - retained);
        pending = input.slice(input.length - retained);
        break;
      }
      output += input.slice(0, match.index);
      const start = match.index + match[0].length;
      const authority = input.slice(start);
      const end = authority.search(authorityEnd);
      if (end < 0 && !final && authority.length <= maxAuthorityLength) {
        pending = input.slice(match.index);
        break;
      }
      if ((end < 0 ? authority.length : end) > maxAuthorityLength) {
        output += match[0] + "[REDACTED]";
        input = end < 0 ? "" : authority.slice(end);
        suppressAuthority = end < 0;
      } else {
        const length = end < 0 ? authority.length : end;
        output += redactUrlCredentials(match[0] + authority.slice(0, length));
        input = authority.slice(length);
      }
    }
    return output;
  }
  return { push: (text) => consume(text), finish: () => consume("", true) };
}
