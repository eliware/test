const canonical = new Set([
  "MYSQL_HOST",
  "MYSQL_PORT",
  "MYSQL_USER",
  "MYSQL_PASSWORD",
  "MYSQL_DATABASE",
  "MYSQL_SSL",
  "MYSQL_TLS_CA_FILE",
  "MYSQL_READHOST",
  "MYSQL_READPORT",
]);
const connectionName =
  /^(?:[A-Z0-9]+_)*(?:MYSQL|MARIADB|DB|DATABASE|SQL)_(?:HOST|HOSTNAME|PORT|USER|USERNAME|PASSWORD|PASS|DATABASE|DB|NAME|URL|URI|DSN|CONNECTION|CONNECTION_STRING|CONNECTION_URL|CONNECTION_URI|SSL|TLS|SSL_CA|SSL_CA_FILE|TLS_CA_FILE|TLS_CA_PATH|READHOST|READPORT|READ_HOST|READ_PORT)$/u;
const connectionUrl = /^(?:POSTGRES|POSTGRESQL|PG|MSSQL)_(?:URL|URI|DSN)$/u;
const prefixedMysql = /^MYSQL_[A-Z0-9_]+_(?:HOST|PORT|USER|PASSWORD|DATABASE|URL|URI|DSN)$/u;

export default function classifyConnectionKey(key) {
  if (canonical.has(key)) return "canonical";
  if (
    connectionName.test(key) ||
    connectionUrl.test(key) ||
    prefixedMysql.test(key) ||
    ["CONNECTION_STRING", "CONNECTION_URL", "CONNECTION_URI"].includes(key)
  )
    return "alternate";
  return null;
}
