import { credentialKeyPattern } from "../../credential-key-pattern.mjs";
export default function redactUrlCredentials(text) {
  return text
    .replace(new RegExp(`([?&](?:${credentialKeyPattern})=)[^&#\\s]+`, "giu"), "$1[REDACTED]")
    .replace(
      /((?:https?|mysql|mariadb|postgres(?:ql)?|mssql|sqlserver):\/\/)[^\s/]*@/giu,
      "$1[REDACTED]@",
    );
}
